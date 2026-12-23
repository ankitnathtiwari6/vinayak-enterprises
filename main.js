// CONTACT DETAILS: fill these in and the site starts using them everywhere.
// phone: "+91 98765 43210"   whatsapp: "919876543210" (digits only)   email: "office@example.com"
const CONTACT = { phone: "", whatsapp: "", email: "", address: "" };

const direct = document.getElementById("direct");
const row = (label, text, href) => {
  const p = document.createElement("p"), b = document.createElement("b");
  b.textContent = label;
  const v = document.createElement(href ? "a" : "span");
  v.textContent = text;
  if (href) v.href = href;
  p.append(b, v);
  direct.append(p);
};
if (CONTACT.phone) row("Phone", CONTACT.phone, "tel:" + CONTACT.phone.replace(/[^+\d]/g, ""));
if (CONTACT.email) row("Email", CONTACT.email, "mailto:" + CONTACT.email);
if (CONTACT.address) row("Office", CONTACT.address);

const canSend = CONTACT.whatsapp || CONTACT.email;
const go = document.getElementById("go"), msg = document.getElementById("msg");
if (!canSend) {
  go.textContent = "Copy project brief";
  msg.textContent = "Our phone and email will be listed here shortly. Until then, you can prepare your brief and copy it.";
}
document.getElementById("brief").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = ["Project enquiry for Vinayak Enterprises", "Name: " + f.get("name"), f.get("org") && "Organisation: " + f.get("org"),
    "Work: " + f.get("type"), "Location: " + f.get("place"), "", f.get("about")].filter((x) => x || x === "").join("\n");
  if (CONTACT.whatsapp) {
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    msg.textContent = "WhatsApp should now be open with your brief. Press send there to reach us.";
  } else if (CONTACT.email) {
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Project enquiry: " + f.get("type"))}&body=${encodeURIComponent(text)}`;
    msg.textContent = "Your email app should now be open with the brief. Press send there to reach us.";
  } else {
    try { await navigator.clipboard.writeText(text); msg.textContent = "Brief copied. It has not been sent to us yet."; }
    catch { msg.textContent = "Your browser blocked copying. Please select and copy the text from the form."; }
  }
});

const bar = document.getElementById("bar");
const onScroll = () => bar.classList.toggle("on", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
