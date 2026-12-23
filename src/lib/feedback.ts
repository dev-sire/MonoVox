import * as Sentry from "@sentry/nextjs";

const forms = {
  feedback: {
    formTitle: "Send feedback",
    messageLabel: "Feedback",
    messagePlaceholder: "What's working, and what isn't?",
    submitButtonLabel: "Send feedback",
    successMessageText: "Feedback sent. Thank you.",
    isEmailRequired: false,
  },
  support: {
    formTitle: "Contact support",
    messageLabel: "What do you need help with?",
    messagePlaceholder: "What were you doing, and what happened?",
    submitButtonLabel: "Send request",
    successMessageText: "Request sent. We'll reply by email.",
    isEmailRequired: true,
  },
};

export async function openFeedbackForm(type: keyof typeof forms) {
  const feedback = Sentry.getFeedback();

  // Falls back to email if Sentry didn't initialise
  if (!feedback) {
    window.location.href = "mailto:aman.shahid@devsire.me";
    return;
  }

  const form = await feedback.createForm({
    ...forms[type],
    tags: { type },
    onFormClose: () => form.removeFromDom(),
    onFormSubmitted: () => form.removeFromDom(),
  });
  form.appendToDom();
  form.open();
}
