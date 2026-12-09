import { Appointment } from "../models/Appointment.js";
import { dayRange } from "../utils/dayRange.js";

interface AggregatedStats {
  total: number;
  scheduled: number;
  waiting: number;
  inConsultation: number;
  completed: number;
  cancelled: number;
  averageWaitMinutes: number | null;
  waitSampleCount: number;
}

const countStatus = (status: string) => ({ $sum: { $cond: [{ $eq: ["$status", status] }, 1, 0] } });

export async function getDailyStats(date: string) {
  const { start, end } = dayRange(date);
  const [result] = await Appointment.aggregate<AggregatedStats>([
    { $match: { scheduledAt: { $gte: start, $lt: end } } },
    { $project: {
      status: 1,
      waitMinutes: {
        $cond: [
          { $and: [
            { $eq: [{ $type: "$checkedInAt" }, "date"] },
            { $eq: [{ $type: "$consultationStartedAt" }, "date"] },
            { $gte: ["$consultationStartedAt", "$checkedInAt"] },
          ] },
          { $divide: [{ $subtract: ["$consultationStartedAt", "$checkedInAt"] }, 60000] },
          null,
        ],
      },
    } },
    { $group: {
      _id: null,
      total: { $sum: 1 },
      scheduled: countStatus("scheduled"),
      waiting: countStatus("waiting"),
      inConsultation: countStatus("in_consultation"),
      completed: countStatus("completed"),
      cancelled: countStatus("cancelled"),
      averageWaitMinutes: { $avg: "$waitMinutes" },
      waitSampleCount: { $sum: { $cond: [{ $ne: ["$waitMinutes", null] }, 1, 0] } },
    } },
  ]).exec();
  if (!result) return { date, total: 0, scheduled: 0, waiting: 0, inConsultation: 0, completed: 0, cancelled: 0, averageWaitMinutes: null, waitSampleCount: 0 };
  // Explicit serialization excludes MongoDB's internal grouping key.
  return {
    date,
    total: result.total,
    scheduled: result.scheduled,
    waiting: result.waiting,
    inConsultation: result.inConsultation,
    completed: result.completed,
    cancelled: result.cancelled,
    averageWaitMinutes: result.averageWaitMinutes,
    waitSampleCount: result.waitSampleCount,
  };
}
