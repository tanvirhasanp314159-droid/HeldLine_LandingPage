// Open and close the mobile navigation menu.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
});

navigation.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', closeMenu)
);

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
});

// Temporary registration button.
document.querySelector('#register-button').addEventListener('click', () => {
    document.querySelector('#registration-message').hidden = false;
});
