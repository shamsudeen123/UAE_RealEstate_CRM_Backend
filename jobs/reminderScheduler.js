const cron = require('node-cron');
const Viewing = require('../models/Viewing');
const Lead = require('../models/Lead');
const Notification = require('../models/Notification');
const { sendViewingReminder, sendLeadFollowUpReminder } = require('../utils/emailService');

// ---------------------------------------------------------------------------
// Helper: date window helpers
// ---------------------------------------------------------------------------
function tomorrowWindow() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function todayWindow() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

// ---------------------------------------------------------------------------
// Job 1: Viewing reminders — send the day before the viewing
// ---------------------------------------------------------------------------
async function processViewingReminders() {
  const { start, end } = tomorrowWindow();

  const viewings = await Viewing.find({
    scheduledAt: { $gte: start, $lte: end },
    status: 'scheduled',
    reminderSent: false,
    isDeleted: false,
  })
    .populate('property', 'title address emirate community')
    .populate('client', 'name email')
    .populate('createdBy', 'name email');

  console.log(`[Reminders] Viewing: ${viewings.length} reminder(s) to send`);

  for (const v of viewings) {
    const clientName = v.client?.name || 'Client';
    const clientEmail = v.client?.email || null;
    const agentEmail = v.createdBy?.email || null;
    const propertyTitle = v.property?.title || 'Property';
    const propertyAddress = [v.property?.community, v.property?.emirate].filter(Boolean).join(', ');

    // Send email
    await sendViewingReminder({
      toEmail: clientEmail,
      agentEmail,
      clientName,
      propertyTitle,
      propertyAddress,
      scheduledAt: v.scheduledAt,
    });

    // In-app notification for the agent/creator
    if (v.createdBy?._id) {
      await Notification.create({
        user: v.createdBy._id,
        message: `Viewing reminder: ${clientName} — ${propertyTitle} is scheduled for tomorrow.`,
        type: 'info',
        link: `/viewings`,
      });
    }

    // Mark as sent
    await Viewing.findByIdAndUpdate(v._id, {
      reminderSent: true,
      reminderSentAt: new Date(),
    });
  }

  return viewings.length;
}

// ---------------------------------------------------------------------------
// Job 2: Lead follow-up reminders — send on the day of followUpDate
// ---------------------------------------------------------------------------
async function processLeadFollowUpReminders() {
  const { start, end } = todayWindow();

  const leads = await Lead.find({
    followUpDate: { $gte: start, $lte: end },
    followUpReminderSent: false,
    isDeleted: false,
    status: { $nin: ['closed', 'lost'] },
  })
    .populate('client', 'name email')
    .populate('property', 'title')
    .populate('createdBy', 'name email')
    .populate('assignedAgent', 'name email');

  console.log(`[Reminders] Lead follow-up: ${leads.length} reminder(s) to send`);

  for (const lead of leads) {
    const clientName = lead.client?.name || 'Client';
    const propertyTitle = lead.property?.title || null;
    const notes = lead.notes || null;

    // Prefer assignedAgent, fall back to createdBy
    const recipient = lead.assignedAgent || lead.createdBy;
    const toEmail = recipient?.email || null;
    const agentName = recipient?.name || 'Agent';

    await sendLeadFollowUpReminder({
      toEmail,
      agentName,
      clientName,
      leadStatus: lead.status,
      notes,
      followUpDate: lead.followUpDate,
      propertyTitle,
    });

    // In-app notification
    if (recipient?._id) {
      await Notification.create({
        user: recipient._id,
        message: `Follow-up due today for ${clientName}${propertyTitle ? ` — ${propertyTitle}` : ''}.`,
        type: 'warning',
        link: `/leads`,
      });
    }

    // Mark as sent
    await Lead.findByIdAndUpdate(lead._id, {
      followUpReminderSent: true,
      followUpReminderSentAt: new Date(),
    });
  }

  return leads.length;
}

// ---------------------------------------------------------------------------
// Run all reminder jobs (exported for manual trigger endpoint)
// ---------------------------------------------------------------------------
async function runAllReminders() {
  const [viewingCount, leadCount] = await Promise.all([
    processViewingReminders(),
    processLeadFollowUpReminders(),
  ]);
  return { viewingReminders: viewingCount, leadFollowUps: leadCount };
}

// ---------------------------------------------------------------------------
// Start cron: every day at 08:00 AM server time
// ---------------------------------------------------------------------------
function startReminderScheduler() {
  // '0 8 * * *' = At 08:00 every day
  cron.schedule('0 8 * * *', async () => {
    console.log('[Reminders] Daily scheduler running at', new Date().toISOString());
    try {
      const result = await runAllReminders();
      console.log('[Reminders] Done:', result);
    } catch (err) {
      console.error('[Reminders] Scheduler error:', err.message);
    }
  });

  console.log('[Reminders] Scheduler registered — runs daily at 08:00');
}

module.exports = { startReminderScheduler, runAllReminders };
