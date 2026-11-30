function doPost(e) {
  var p = e.parameter || {};
  var corp = "Cerere nouă de pe site\n\n" +
    "Serviciu: " + (p.serviciu || "-") + "\n" +
    "Nume: " + (p.nume || "-") + "\n" +
    "Telefon: " + (p.tel || "-") + "\n" +
    "E-mail: " + (p.email || "-") + "\n" +
    "NDA înainte de documentație: " + (p.nda ? "da" : "nu") + "\n\n" +
    "Detalii:\n" + (p.mesaj || "-");
  var opt = { name: "Site HARDGRID" };
  if (p.email) opt.replyTo = p.email;
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    "Cerere site: " + (p.serviciu || "") + " - " + (p.nume || ""), corp, opt);
  return ContentService.createTextOutput("ok");
}
