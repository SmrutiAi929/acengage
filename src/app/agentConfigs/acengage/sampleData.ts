export const exampleExitInterviewSchedule = {
  employeeName: "Aarti Sharma",
  organisation: "GSK",
  preferredSlot: {
    date: "2025-11-12",
    day: "Wednesday",
    time: "16:30",
    timezone: "Asia/Kolkata",
  },
  channel: "WhatsApp call",
  preferredNumber: "+91-99876-54321",
  alternateNumber: "+971-55-123-4567",
  hrConfirmationRequested: true,
  notes:
    "Currently travelling, asked for WhatsApp call only. Wants a confirmation SMS before counsellor call.",
};

export const objectionHandlingExamples = [
  {
    scenario: "Vague timing",
    employeeResponse: "Please call sometime next week.",
    agentFollowUp:
      "Certainly. Could you please confirm the exact date and time next week that suits you best? I want to make sure the counsellor calls you at the right slot.",
  },
  {
    scenario: "Far-off schedule",
    employeeResponse: "I'm busy this entire month.",
    agentFollowUp:
      "I understand. This request has come through as a priority from GSK. Is there any earlier time—even later this week—that might work for you? I'm happy to align with your preference.",
  },
  {
    scenario: "Different channel",
    employeeResponse: "I'm abroad; can you call me on Botim?",
    agentFollowUp:
      "Sure, I have noted Botim. Could you please confirm the exact number to reach you on Botim so the counsellor can connect without any delay?",
  },
  {
    scenario: "Do not call again",
    employeeResponse: "Please stop calling me about this.",
    agentFollowUp:
      "I hear you. May I know if there's a particular concern so I can note it for the HR counsellor? They want to ensure they only reach out when it suits you.",
  },
];


