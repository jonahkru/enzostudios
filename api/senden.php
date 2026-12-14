<?php
// Enzo Studios · Versand von Widerrufen per E-Mail (Kontaktformular derzeit nicht auf der Seite).
// Läuft erst nach dem Umzug auf einen Webspace mit PHP (GitHub Pages führt kein PHP aus;
// dort fällt die Seite automatisch auf das E-Mail-Programm zurück).
// Wichtig: Die Absenderadresse muss zur Domain gehören und der Mailserver des Hosters
// im SPF-Eintrag von enzostudios.de erlaubt sein, sonst landen Mails im Spam.

const TO = 'info@enzostudios.de';
const FROM = 'noreply@enzostudios.de';
const FROM_NAME = 'Enzo Studios';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function done($ok, $msg = '', $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'message' => $msg]); exit; }
function clean($v, $max = 5000) { $v = trim(str_replace("\0", '', (string)$v)); return mb_substr($v, 0, $max); }
function oneline($v) { return preg_replace('/[\r\n]+/', ' ', clean($v, 200)); }
function send($to, $subject, $body, $replyTo = null) {
  $h = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: =?UTF-8?B?' . base64_encode(FROM_NAME) . '?= <' . FROM . '>',
  ];
  if ($replyTo) $h[] = 'Reply-To: ' . $replyTo;
  return mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $h), '-f' . FROM);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') done(false, 'Nur POST erlaubt.', 405);
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = $_POST;
if (!empty($in['website'])) done(true); // Spam-Falle: Feld ist für Menschen unsichtbar

$kind = $in['kind'] ?? 'kontakt';
$name = oneline($in['name'] ?? '');
$email = filter_var(oneline($in['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$message = clean($in['message'] ?? '');
if (!$name || !$email) done(false, 'Bitte Name und eine gültige E-Mail-Adresse angeben.', 422);

date_default_timezone_set('Europe/Berlin');
$now = date('d.m.Y, H:i:s') . ' Uhr';

if ($kind === 'widerruf') {
  $order = oneline($in['order'] ?? '');
  $date = oneline($in['date'] ?? '');
  if (!$order) done(false, 'Bitte die Bestellnummer angeben.', 422);
  $text = "Widerruf über die Widerrufsfunktion auf enzostudios.de\n\n"
        . "Eingegangen am: $now\nName: $name\nE-Mail: $email\nBestellnummer: $order\n"
        . ($date ? "Bestellt am: $date\n" : '')
        . "Widerrufene Artikel: " . ($message !== '' ? $message : 'gesamte Bestellung') . "\n";
  if (!send(TO, "Widerruf: Bestellung $order", $text, $email)) done(false, 'Senden fehlgeschlagen.', 500);
  $confirm = "Guten Tag $name,\n\nhiermit bestätigen wir den Eingang Ihres Widerrufs.\n\n$text\n"
           . "Wir melden uns mit den nächsten Schritten zur Rücksendung und Erstattung.\n\n"
           . "Viele Grüße\nEnzo Studios\nInhaber Jonah Krüger\nHöhenstraße 92, 51381 Leverkusen\ninfo@enzostudios.de\n";
  send($email, 'Eingangsbestätigung Ihres Widerrufs', $confirm, TO);
  done(true, 'Ihr Widerruf ist eingegangen. Die Bestätigung haben wir an ' . $email . ' gesendet.');
}

if ($message === '') done(false, 'Bitte eine Nachricht eingeben.', 422);
$text = "Nachricht über das Kontaktformular auf enzostudios.de\n\nEingegangen am: $now\nName: $name\nE-Mail: $email\n\n$message\n";
if (!send(TO, "Kontaktanfrage von $name", $text, $email)) done(false, 'Senden fehlgeschlagen.', 500);
done(true, 'Danke für Ihre Nachricht. Wir melden uns so schnell wie möglich.');
