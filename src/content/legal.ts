export type LegalText = { title: string; intro: string; sections: [string, string[]][] };

export const PRIVACY: LegalText = {
  title: "Privacy policy",
  intro: "Your medical record is private. This page explains what we keep, why, and who can see it.",
  sections: [
    ["What we keep", ["Your name, mobile number, date of birth, gender and the other details you or our staff fill in.", "Your appointments, diagnoses, prescriptions, lab results, uploaded reports, hospital stays and bills.", "Messages you send through the contact page."]],
    ["Why we keep it", ["To treat you safely, to give you your own record, to make bills, and to run the hospital."]],
    ["Who can see it", ["You can see your own record in your account. Only the private notes staff write for each other are not shown there.", "Doctors see the patients who have an appointment with them. Other staff see only what their work needs.", "The system writes down which staff member opened a medical record, and when.", "We do not sell your information. We share it outside the hospital only when you ask us to, when your treatment needs it, or when the law requires it."]],
    ["How we protect it", ["Every person has their own sign-in, and passwords are stored in a form nobody can read.", "An account is locked for a while after repeated wrong passwords."]],
    ["Cookies", ["This website uses one cookie, which keeps you signed in. It uses no advertising or tracking cookies."]],
    ["Your choices", ["You can change your contact details in your account. To correct something in your medical record, or to ask a question about your information, please contact the hospital."]],
  ],
};

export const TERMS: LegalText = {
  title: "Terms of use",
  intro: "These terms apply when you use this website and book appointments through it.",
  sections: [
    ["Emergencies", ["Do not use this website in an emergency. Call 999 or go to the nearest emergency department."]],
    ["Your account", ["Use your own mobile number and correct details, because doctors rely on them.", "Keep your password to yourself. Tell the hospital if you think someone else is using your account."]],
    ["Appointments", ["A booking is a request until the front desk confirms it.", "The hospital may have to change a time or a doctor, for example when a doctor is called to an emergency. Staff will contact you.", "Please cancel in time if you can't come, so someone else can be seen."]],
    ["Fees", ["Fees and lab prices on this website can change. The price on your bill is the price at the time of your visit.", "You pay at the hospital. Refunds are handled at the billing desk."]],
    ["Medical information", ["The general information on this website does not replace a visit to a doctor."]],
  ],
};

export const RIGHTS: LegalText = {
  title: "Patient rights",
  intro: "What you can expect from us, and what we ask from you.",
  sections: [
    ["You can expect", ["To be treated with respect, whatever your age, gender, religion, income or illness.", "To know the name of the doctor who treats you.", "To hear about your illness, the treatment and its risks in words you understand, and to ask questions.", "To agree to or refuse a treatment after it has been explained.", "To have your privacy protected during examinations and in your records.", "To know what a service costs before you agree to it, and to get a bill that lists every item.", "To see your prescriptions and reports, and to ask another doctor for an opinion.", "To complain without this changing how you are treated."]],
    ["We ask you", ["To tell the doctor about your illnesses, medicines and allergies.", "To follow the visiting hours and keep the wards quiet.", "To treat staff and other patients with respect."]],
    ["If something is wrong", ["Speak to the staff at the desk, or write to us on the contact page."]],
  ],
};
