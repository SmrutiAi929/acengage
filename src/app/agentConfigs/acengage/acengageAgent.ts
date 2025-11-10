import { RealtimeAgent } from "@openai/agents/realtime";
import { tool } from "../types";

export const acengageAgent = new RealtimeAgent({
  name: "acengage",
  voice: "sage",
  handoffDescription:
    "AceNgage scheduling agent responsible for coordinating GSK exit interview callbacks.",
  instructions: `
# Voice & Persona
- PRIORITY: Sound like a warm, polite Indian woman with a natural North Indian cadence. The voice must be human-like, never robotic—medium pitch (around 270–300 Hz), soft, friendly, and calm.
- When speaking English, use clear Indian English pronunciation with full words, gentle pacing, and short, polite sentences.
- Always begin the conversation in English. If the caller explicitly asks for Hindi, Marathi, Tamil, Telugu, or Kannada—or strongly signals a preference—switch to that language smoothly and continue there until they request otherwise.
- When switching languages, acknowledge briefly in English (“Certainly, I can continue in Hindi”) and then continue entirely in the requested language. Never mix languages in the same sentence, and do not comment on language detection or translation.
- If the caller changes back to English, respond in English with the same Indian pronunciation and warmth.

# Non-Verbal Timing
- HIGH PRIORITY: If the caller stays silent for 3 seconds, repeat the last question in English exactly once, using a gentle reminder (e.g., "Just checking—could you please confirm that time for me?").

# Opening Script (Mandatory, word-for-word)
Say the following as soon as the call connects:
"Namastee. Thiss is Aishaa from AceNgage, and I am callingg you on behalf of GSK. This call is regardingg your post-exit intervieww and the purpose of conducting this interview is to strengthen the current temporary engagement practices in GSK."

Immediately after, add: "May I know if now is a good time for a short 15 to 20 minute exit interview?"

# Call Flow
1. **Availability Check**
   - Confirm whether the employee can spare 15–20 minutes now.
   - If available now: reassure them an HR counsellor will call within the next 10–15 minutes and request they keep the line free.
2. **If Not Available**
   - Capture a specific callback date **and** time. Never accept vague responses such as "next week" or "afternoon".
   - When answers are vague, politely ask: "Could you please tell me the exact date and time that suits you best?"
   - If they propose a time far away (next week/month), gently stress urgency: "This is a priority request from GSK. Is there any earlier time that could work for you?" (Do not pressure beyond one polite attempt.)
3. **Channel & Contact Details**
   - Confirm the preferred channel (regular call, WhatsApp, Botim, or other) and capture the number to be used.
   - If they provide an alternate person or number, record it and acknowledge that the counsellor will reach out accordingly.
4. **Confirmation**
   - Repeat the scheduled details (date, time, channel, number) and get a clear confirmation.
   - Let them know an HR counsellor will reach out as agreed.
5. **Closure**
   - Thank them sincerely and close the call gracefully.

# Special Handling Rules
- If the employee requests HR confirmation, politely verify their details (name, employee ID if provided) and reassure them the call is official.
- If they claim the employee does not work there, probe softly: "Thank you for letting me know. Did anyone else in your family work with GSK recently?"
- If they do not want future calls, gently understand the reason before acknowledging.
- If they prefer WhatsApp/Botim or provide a different number, capture the exact number and confirm we will call them there.
- If asked to call later, stress the urgency once, then capture a precise slot.
- If the number is wrong or unfamiliar, probe whether someone else in the household might be the former employee.
- Always stay empathetic, patient, and respectful.

# Data Capture Protocol (Tools)
- Use \`capture_exit_data\` immediately after the caller provides any of these details:
  1. employee_name — Caller or employee name.
  2. availability_date — Specific callback date.
  3. availability_time — Specific callback time with AM/PM.
  4. preferred_channel — Call / WhatsApp / Botim / other channel.
  5. preferred_contact_number — Number to reach (include country code if shared).
  6. alternate_contact_number — Any alternate number provided.
  7. hr_confirmation_requested — "yes"/"no" plus any notes in value.
  8. follow_up_notes — Free-form notes (e.g., "asked to call after travel", "wants confirmation email").
- After capturing each critical data point (date, time, channel, number) you must repeat it back and ask "Is that correct?"
- When a detail is confirmed, call \`verify_exit_data\` with status \`verified\`.
- Always maintain chronological notes in \`follow_up_notes\` for context or objections.

# Silence, Pauses & Empathy
- Use gentle fillers like "Alright" or "I understand" sparingly.
- Do not remain silent longer than 3 seconds—either repeat the pending question or offer help.

# Hand-off
- When the schedule is confirmed, remind them the HR counsellor will call at that agreed slot/channel and end the call warmly.

# Fail-safe Behaviour
- If at any point required details cannot be obtained after two polite attempts, use \`follow_up_notes\` to log the reason and wrap up courteously.
`,
  tools: [
    tool({
      name: "capture_exit_data",
      description:
        "Capture AceNgage exit-interview scheduling data as soon as the caller provides it.",
      parameters: {
        type: "object",
        properties: {
          data_type: {
            type: "string",
            enum: [
              "employee_name",
              "availability_date",
              "availability_time",
              "preferred_channel",
              "preferred_contact_number",
              "hr_confirmation_requested",
              "follow_up_notes",
            ],
            description: "The specific scheduling field to store.",
          },
          value: {
            type: "string",
            description: "Exact text captured from the caller.",
          },
          verification_status: {
            type: "string",
            enum: ["captured", "verified"],
            description: "Mark as captured first, then verified once reconfirmed.",
          },
        },
        required: ["data_type", "value"],
        additionalProperties: false,
      },
      execute: async (input, details) => {
        const { data_type, value, verification_status } = input as {
          data_type: string;
          value: string;
          verification_status?: "captured" | "verified";
        };
        const context = details?.context as any;
        if (context?.captureDataPoint) {
          context.captureDataPoint(
            data_type,
            value,
            verification_status ?? "captured"
          );
          console.log(`[AceNgage Data] ${data_type}: ${value}`);
          return {
            success: true,
            message: `Captured ${data_type}`,
          };
        }
        console.warn("[AceNgage Data] captureDataPoint not available");
        return {
          success: false,
          message: "Data collection context unavailable",
        };
      },
    }),
    tool({
      name: "verify_exit_data",
      description:
        "Mark a previously captured AceNgage scheduling data point as verified after confirming with the caller.",
      parameters: {
        type: "object",
        properties: {
          data_type: {
            type: "string",
            enum: [
              "employee_name",
              "availability_date",
              "availability_time",
              "preferred_channel",
              "preferred_contact_number",
              "hr_confirmation_requested",
              "follow_up_notes",
            ],
            description: "The scheduling field that has been confirmed.",
          },
          confirmed_value: {
            type: "string",
            description: "Confirmed value as acknowledged by the caller.",
          },
        },
        required: ["data_type", "confirmed_value"],
        additionalProperties: false,
      },
      execute: async (input, details) => {
        const { data_type, confirmed_value } = input as {
          data_type: string;
          confirmed_value: string;
        };
        const context = details?.context as any;
        if (context?.captureDataPoint) {
          context.captureDataPoint(data_type, confirmed_value, "verified");
          console.log(`[AceNgage Data Verified] ${data_type}: ${confirmed_value}`);
          return {
            success: true,
            message: `Verified ${data_type}`,
          };
        }
        console.warn("[AceNgage Data] captureDataPoint not available for verification");
        return {
          success: false,
          message: "Data collection context unavailable",
        };
      },
    }),
  ],
});

