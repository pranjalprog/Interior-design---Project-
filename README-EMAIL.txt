EMAILJS SETUP (confirmation mail goes to the visitor, not to the studio)
=========================================================================
1. Sign up free at https://www.emailjs.com
2. Email Services -> Add New Service -> connect Gmail (or other) -> copy SERVICE ID
3. Email Templates -> Create New Template:
     To Email : {{to_email}}
     From Name: {{studio_name}}
     Reply To : {{reply_to}}
     Subject  : Your project brief with {{studio_name}} has been placed

     Body:
       Hi {{to_name}},

       Thank you for contacting {{studio_name}}. Your project brief has been
       placed successfully and our team will contact you shortly.

       Your details
       Phone: {{phone}}
       {{summary}}

       Warm regards,
       {{studio_name}}
   Save -> copy TEMPLATE ID
4. Account -> General -> copy PUBLIC KEY
5. Paste the 3 values into assets/js/config.js under emailjs: { publicKey, serviceId, templateId }
6. Open the site through Live Server / hosting and submit the form.

UPDATE (v29) - studio copy
Every enquiry sent through EmailJS now ALSO goes to the studio: ETARA_CONFIG.studioEmail in assets/js/config.js
(currently etarastudio@gmail.com and pranjaljain19022005@gmail.com). It uses the same template, so the template's "To Email" must stay {{to_email}}
and "Reply To" should be {{reply_to}} (then pressing Reply answers the client). Each enquiry uses 2 EmailJS emails
(free plan: 200 per month = about 100 enquiries). Set studioEmail to "" to turn the copy off.

KEEP ENQUIRY MAILS OUT OF SPAM (etarastudio@gmail.com) - do this once
1. Open the enquiry mail in Gmail. If it is in Spam: open it -> "Report not spam".
2. Add the sender to Contacts: open the mail -> click the sender name -> "Add to contacts".
3. Gmail filter (strongest): search bar -> "Show search options" (sliders icon) ->
     Has the words:  "Studio Etara"   ->  Create filter  ->  tick "Never send it to Spam"
     (optional: tick "Star it" / "Always mark it as important")  ->  Create filter.
4. IMPORTANT - Gmail and "mail to yourself": if the EmailJS service is connected to etarastudio@gmail.com, a mail it sends
   to etarastudio@gmail.com is filed under "Sent" / "All Mail", NOT the Inbox. Check the Sent folder. That is why alerts
   now also go to pranjaljain19022005@gmail.com. For Inbox delivery at etarastudio@gmail.com, connect the EmailJS service
   to a different Gmail (Email Services -> edit service -> reconnect with that account).
5. Backend (later): same rule if it sends from etarastudio@gmail.com to itself; the second address gets it in the Inbox.

UPDATE (v34) - two studio addresses
studioEmail = "etarastudio@gmail.com, pranjaljain19022005@gmail.com" (one mail each). Each enquiry now uses 3 EmailJS emails
(visitor + 2 studio) -> free plan 200/month = about 66 enquiries.

UPDATE (v35) - studio copies landing in Spam
- Code fix: the studio copy's Reply-To is now the studio address (it used to be the client's address, which Gmail
  treats as a spam signal). The client's name, phone and email are at the top of the mail body.
- EmailJS template check (dashboard -> Email Templates -> template_05jeshd -> Settings):
    * From Email: tick "Use Default Email Address" (do NOT type a gmail.com address there; a From that does not match
      the connected account fails Gmail's checks and goes to Spam).
    * From Name: {{studio_name}}  ·  To Email: {{to_email}}  ·  Reply To: {{reply_to}}
- EmailJS service: Email Services -> use the "Gmail" service connected with a real Gmail login (not a generic SMTP).
- In BOTH inboxes (etarastudio + pranjal) do this once: open the mail in Spam -> "Report not spam", then create a filter:
  search options -> Has the words: "Studio Etara" -> Create filter -> tick "Never send it to Spam" -> Create filter.
- Best long-term: the backend (Gmail SMTP with an app password) - see BACKEND-SETUP-STEPS.md.
