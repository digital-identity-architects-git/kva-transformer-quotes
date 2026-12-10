<?php
// Handles the contact / quote form on contact.html and emails it to you.
// Create this mailbox in SiteGround (Site Tools > Email > Accounts) so mail sends and arrives reliably.
$to   = 'info@kva-transformer-quotes.com';
$from = 'info@kva-transformer-quotes.com';

function back($status) {
    // Send visitors back to the page they came from (a size page or contact.html).
    // source is a folder page like "sizes/75-kva-transformer" or a root page like "index".
    $page = '/contact.html';
    $src = isset($_POST['source']) ? (string) $_POST['source'] : '';
    if (preg_match('#^[a-z0-9-]+(/[a-z0-9-]+)*$#', $src)) {
        if (is_file(__DIR__ . '/' . $src . '/index.html')) {
            $page = '/' . $src . '/';
        } elseif (is_file(__DIR__ . '/' . $src . '.html')) {
            $page = $src === 'index' ? '/' : '/' . $src . '.html';
        }
    }
    $anchor = $page === '/contact.html' ? '#form' : '#quote';
    header('Location: ' . $page . '?status=' . $status . $anchor, true, 303);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    back('error');
}

// Spam trap: real visitors leave this hidden field empty.
if (!empty($_POST['website'])) {
    back('sent');
}

function field($name, $max = 200) {
    $v = isset($_POST[$name]) ? trim((string) $_POST[$name]) : '';
    $v = str_replace(["\r", "\n"], ' ', $v); // prevent header injection
    return mb_substr($v, 0, $max);
}

$name    = field('name');
$email   = field('email');
$message = isset($_POST['message']) ? mb_substr(trim((string) $_POST['message']), 0, 5000) : '';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || ($message === '' && field('kva', 20) === '')) {
    back('error');
}

$fields = [
    'Name'              => $name,
    'Company'           => field('company'),
    'Email'             => $email,
    'Phone'             => field('phone', 40),
    'kVA rating'        => field('kva', 20),
    'Phase'             => field('phase', 20),
    'Primary voltage'   => field('primary_voltage', 40),
    'Secondary voltage' => field('secondary_voltage', 40),
    'Project ZIP'       => field('zip', 10),
    'Needed by'         => field('timeline', 40),
    'Type'              => field('type', 60),
    'New/reconditioned' => field('condition', 60),
    'Sent from page'    => field('source', 60),
];

$body = "New request from kva-transformer-quotes.com\n\n";
foreach ($fields as $label => $value) {
    if ($value !== '') {
        $body .= str_pad($label . ':', 20) . $value . "\n";
    }
}
if ($message !== '') {
    $body .= "\nMessage:\n" . $message . "\n";
}

$subject = 'Quote request' . ($fields['kVA rating'] !== '' ? ' - ' . $fields['kVA rating'] . ' kVA' : '') . ' - ' . $name;
$headers = [
    'From: kVA Transformer Quotes <' . $from . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'Content-Type: text/plain; charset=UTF-8',
];

$ok = mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers), '-f' . $from);
back($ok ? 'sent' : 'error');
