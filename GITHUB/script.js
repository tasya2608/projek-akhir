const input = document.getElementById('username');
const btn = document.getElementById('btn');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const profileDiv = document.getElementById('profile');

const avatar = document.getElementById('avatar');
const nameEl = document.getElementById('name');
const userEl = document.getElementById('user');
const bioEl = document.getElementById('bio');
const reposEl = document.getElementById('repos');
const linkEl = document.getElementById('link');

btn.addEventListener('click', getData);
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getData();
});

async function getData() {
    const username = input.value.trim();
    if (!username) return;

    loading.classList.remove('hide');
    errorDiv.classList.add('hide');
    profileDiv.classList.add('hide');

    try {
        const res = await fetch(`https://api.github.com/users/${username}`);
        
        if (res.status === 404) {
            loading.classList.add('hide');
            errorDiv.classList.remove('hide');
            return;
        }

        const data = await res.json();

        avatar.src = data.avatar_url;
        nameEl.textContent = data.name || 'Tanpa Nama';
        userEl.textContent = `@${data.login}`;
        bioEl.textContent = data.bio || 'Tidak ada bio.';
        reposEl.textContent = data.public_repos;
        linkEl.href = data.html_url;

        loading.classList.add('hide');
        profileDiv.classList.remove('hide');

    } catch (err) {
        loading.classList.add('hide');
        alert('Ada masalah koneksi!');
    }
}