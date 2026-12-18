const form = document.querySelector('#contactForm');
const fields = [...form.querySelectorAll('input, textarea')];
const feedback = form.querySelector('[role=status]');

function validate(field) {
  const value = field.value.trim();
  let error = '';
  if (!value) error = 'Please fill in this field.';
  else if (field.type === 'email' && (field.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))) {
    error = 'Enter an email like name@example.org.';
  } else if (value.length < field.minLength || value.length > field.maxLength) {
    error = 'Use ' + field.minLength + ' to ' + field.maxLength + ' characters.';
  }
  document.getElementById(field.id + 'Error').textContent = error;
  field.setAttribute('aria-invalid', Boolean(error));
  return !error;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = fields.filter(field => !validate(field));
  feedback.textContent = invalid.length ? 'Please correct the highlighted fields.'
    : 'All fields passed validation. This demo sent no message.';
  invalid[0]?.focus();
});
form.addEventListener('input', event => {
  feedback.textContent = '';
  if (event.target.hasAttribute('aria-invalid')) validate(event.target);
});
// Use inline errors instead of browser popups once the handlers are ready.
form.noValidate = true;
form.querySelector('button').disabled = false;
