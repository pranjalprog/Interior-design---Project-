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
