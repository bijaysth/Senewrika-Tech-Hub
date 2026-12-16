(function () {
  var form = document.getElementById('contactForm');
  var statusEl = document.getElementById('cfStatus');
  if (!form || !statusEl) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = (document.getElementById('cfName').value || '').trim();
    var email = (document.getElementById('cfEmail').value || '').trim();
    var subject = (document.getElementById('cfSubject').value || '').trim();
    var message = (document.getElementById('cfMessage').value || '').trim();

    if (!name || !email || !subject || !message) {
      statusEl.textContent = 'Please fill in all required fields before sending.';
      statusEl.className = 'c-form-status is-visible';
      return;
    }

    var bodyText = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
    var mailtoHref =
      'mailto:sth.npj@gmail.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(bodyText);

    statusEl.textContent = '';
    var textNode = document.createTextNode(
      'Thank you, ' + name + '! Your message is ready — '
    );
    var link = document.createElement('a');
    link.href = mailtoHref;
    link.textContent = 'click here to open your email app';
    var tailNode = document.createTextNode(
      ' or message us on WhatsApp at +977-9848262702.'
    );

    statusEl.appendChild(textNode);
    statusEl.appendChild(link);
    statusEl.appendChild(tailNode);
    statusEl.className = 'c-form-status is-visible';
  });
})();
