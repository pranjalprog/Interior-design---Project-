# Backend setup: automatic Email + WhatsApp alerts (step by step)

Goal: jab bhi koi website par form bhare, studio ko **apne aap** email aur WhatsApp mile, enquiry admin panel me save ho.
Code aur settings taiyaar hain. Sirf ye kaam aapke accounts me karne hain (mai aapke account me login nahi kar sakta).

Values pehle se bhari hain: enquiry alerts **etarastudio@gmail.com** aur **pranjaljain19022005@gmail.com** dono par aate hain (bhejne wala Gmail: etarastudio@gmail.com; khud ko bheji mail Gmail "Sent" me rakhta hai, isliye doosra address bhi hai), WhatsApp **917023011751**.

---

## Step 1. Gmail "App password" banao (email bhejne ke liye) — 3 minute
1. etarastudio@gmail.com se login karo → https://myaccount.google.com → **Security**.
2. **2-Step Verification** ON karo (agar off hai).
3. Search me "App passwords" likho → naya banao (naam: Etara website) → 16 letters ka password milega.
4. Ise sambhal ke rakho. Step 3 me chahiye. (Normal Gmail password **nahi** chalega.)

## Step 2. CallMeBot key lo (free WhatsApp alerts) — 2 minute
1. **Studio ke phone (7023011751)** me WhatsApp kholo.
2. https://www.callmebot.com/blog/free-api-whatsapp-messages/ par jo number likha hai, use contact me save karo
   (abhi tak ye `+34 644 51 95 23` tha; site par check kar lena).
3. Us number par WhatsApp message bhejo: `I allow callmebot to send me messages`
4. Reply me ek **API key** (number) aayegi. Sambhal ke rakho.
> CallMeBot ek free third-party service hai. Kabhi-kabhi slow ho sakti hai. Pakki guarantee chahiye to baad me Meta WhatsApp Cloud API ya Twilio (admin Settings me option hai).

## Step 3. Render par backend daalo — 10 minute
1. Poora project GitHub par push karo (repo: pranjalprog/Interior-design---Project-). `_backup/` folder pehle delete kar do.
2. https://render.com → login (GitHub se) → **New → Blueprint** → apna repo chuno.
   Render project ke root me `render.yaml` padhega. Usme saari settings pehle se hain.
3. Render 3 cheezein poochega. Ye bharo:
   - `ADMIN_PASSWORD` → admin panel ka lamba password (khud chuno)
   - `ETARA_SMTP_PASS` → Step 1 wala 16-letter App password
   - `ETARA_CALLMEBOT_APIKEY` → Step 2 wali key
4. **Apply / Deploy** dabao. 3-5 minute me link milega, jaise `https://etara-backend.onrender.com`.
> Plan: `render.yaml` me "starter" (paid) hai, kyunki enquiries save rakhne ke liye disk chahiye.
> Free plan lena ho to `render.yaml` se `disk` wala hissa aur `DATA_DIR` hata do: alerts tab bhi jayenge,
> par admin me purani enquiries har deploy par mit jayengi, aur free server 15 min baad so jata hai (pehla form ~40 sec le sakta hai).

## Step 4. Website ko backend se jodo — 1 minute
`assets/js/config.js` me ek line badlo:
```js
backendUrl: "https://etara-backend.onrender.com",   // Step 3 wala aapka link
```
- Website Netlify/Vercel par hai → upar wala poora link likho, phir website dobara deploy karo.
- Ya website bhi Render se hi chalani hai (same link par website + admin) → `backendUrl: "same-origin"` likho.

## Step 5. Test karo — 2 minute
1. `https://<aapka-render-link>/admin` kholo → ADMIN_PASSWORD se login.
2. **Settings** → "Send test email" aur "Send test WhatsApp" dabao → dono studio ko milne chahiye.
3. Website par ek test enquiry bhejo → studio ko email + WhatsApp, client ko confirmation, admin me enquiry dikhegi.
4. Settings → "Websites allowed to send enquiries" me apni website ka address daalo (jaise `https://studioetara.in`).

---

## Kuch galat ho to
- **Email nahi aaya:** admin → enquiry kholo → neeche likha hoga kyun (galat app password, 2-step off...). Theek karke **Resend**.
- **WhatsApp nahi aaya:** CallMeBot key / number check karo (number `917023011751`, bina + ke). Resend dabao.
- **Backend band ho ya so raha ho:** website form phir bhi EmailJS se studio ko email bhej deti hai (safety net), enquiry khoti nahi.
- Admin me koi value save karoge to wo Render wali value se upar maani jayegi.

## Already ho chuka hai (aapko kuch nahi karna)
- Backend local par test hua: enquiry save → studio email → WhatsApp (917023011751) → client confirmation (sab mock karke, koi real message nahi gaya).
- Website: backend ho to backend se, na ho ya down ho to EmailJS se; dono me studio ko email jata hai.
- Thank-you screen par "Send on WhatsApp" button (client khud bhi details bhej sakta hai).
