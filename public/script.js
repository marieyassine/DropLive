const $ = id => document.getElementById(id);
const form = $('upload'), file = $('file');

let editing = null;
let items = [];
let requestVersion = 0;

// Splash Screen

let splashFinished = false;
let splashScheduled = false;
const splashStart = Date.now();
const seenItems = new Set();

function finishSplash() {
    if (splashScheduled) return;
    splashScheduled = true;

    const remaining = Math.max(
        0,
        1600 - (Date.now() - splashStart)
    );

    setTimeout(() => {
        const splash = $('splash-screen');

        if (splash) {
            splash.classList.add('hide');
        }

        splashFinished = true;

        revealCards();
    }, remaining);
}

function revealCards() {
    let index = 0;

    document.querySelectorAll('#gallery .item')
        .forEach(card => {
            const id = card.dataset.id;

            if (!seenItems.has(id)) {
                card.style.setProperty(
                    '--delay',
                    Math.min(index * 120, 600) + 'ms'
                );

                card.classList.add('reveal');
                seenItems.add(id);
                index++;

                card.addEventListener(
                    'animationend',
                    () => card.classList.remove('reveal'),
                    { once: true }
                );
            }
        });
}

// Prevent an endless loading screen

setTimeout(finishSplash, 8000);

// API Requests

async function api(path = '', options = {}) {
    const res = await fetch('/api/items' + path, options);
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || 'Request failed');
    }

    return data;
}

function notice(text) {
    $('message').textContent = text;
}

function activity(text) {
    const li = document.createElement('li');

    li.textContent =
        text + ' · ' + new Date().toLocaleTimeString();

    $('events').prepend(li);

    while ($('events').children.length > 6) {
        $('events').lastElementChild.remove();
    }
}

// Media Gallery

function render() {
    $('gallery').replaceChildren();
    $('count').textContent = items.length + ' items';

    if (!items.length) {
        $('gallery').textContent =
            'No images yet. Upload your first image.';
    }

    for (const item of items) {
        const card = document.createElement('article');
        card.className = 'item';
        card.dataset.id = item._id;

        const img = document.createElement('img');
        img.src = item.fileUrl;
        img.alt = item.title || 'Uploaded image';
        img.loading = 'lazy';

        const title = document.createElement('h3');
        title.textContent = item.title;

        const desc = document.createElement('p');
        desc.textContent = item.description || '';

        const actions = document.createElement('div');
        actions.className = 'actions';

        // Edit Button

        const edit = document.createElement('button');
        edit.textContent = 'Edit';

        edit.onclick = () => {
            editing = item._id;

            form.elements.title.value = item.title;
            form.elements.description.value =
                item.description || '';

            file.value = '';
            file.required = false;

            form.querySelector('[type=submit]')
                .textContent = 'Save changes';

            $('cancel').hidden = false;

            form.scrollIntoView({
                behavior: 'smooth'
            });
        };

        // Delete Button

        const del = document.createElement('button');
        del.textContent = 'Delete';

        del.onclick = async () => {
            if (!confirm('Delete this image?')) return;

            try {
                await api(
                    '/' + encodeURIComponent(item._id),
                    { method: 'DELETE' }
                );

                if (editing === item._id) {
                    reset();
                }

                await load();
                } catch (e) {
                notice(e.message);
            }
        };

        // Like Button

        const like = document.createElement('button');

        like.textContent = '♡ ' + (item.likes || 0);

        like.onclick = async () => {
            try {
                await api(
                    '/' + encodeURIComponent(item._id) + '/like',
                    { method: 'PATCH' }
                );

                await load();

            } catch (e) {
                notice(e.message);
            }
        };

        actions.append(like, edit, del);

        card.append(img, title, desc, actions);

        $('gallery').append(card);
    }

    if (splashFinished) {
        revealCards();
    }
}

// Load Media

async function load() {
    const version = ++requestVersion;

    try {
        const data = await api();

        if (version !== requestVersion) return;

        items = Array.isArray(data) ? data : data.items;

        if (!Array.isArray(items)) {
            throw new Error('Unexpected API response');
        }

        render();

    } catch (e) {
        if (version === requestVersion) {
            notice('Could not load media: ' + e.message);
        }

    } finally {
        if (version === requestVersion) {
            finishSplash();
        }
    }
}

// Reset Upload Form

function reset() {
    editing = null;

    form.reset();

    file.required = true;

    form.querySelector('[type=submit]')
        .textContent = 'Upload image';

    $('cancel').hidden = true;
}

$('cancel').onclick = reset;

// Upload and Update

form.onsubmit = async e => {
    e.preventDefault();

    const selected = file.files[0];

    if (
        selected &&
        (
            !['image/jpeg', 'image/png', 'image/webp']
                .includes(selected.type) ||
            selected.size > 5 * 1024 * 1024
        )
    ) {
        notice('Choose a JPEG, PNG or WebP image up to 5 MB.');
        return;
    }

    const body = new FormData(form);

    if (!selected) {
        body.delete('file');
    }

    const button = form.querySelector('[type=submit]');

    button.disabled = true;

    try {
        await api(
            editing ? '/' + encodeURIComponent(editing) : '',
            {
                method: editing ? 'PUT' : 'POST',
                body
            }
        );

        reset();

        notice('Saved successfully.');

        await load();

    } catch (e) {
        notice(e.message);

    } finally {
        button.disabled = false;
    }
};

// Drag and Drop

const drop = $('drop');

drop.onclick = e => {
    if (e.target !== file) {
        file.click();
    }
};

drop.onkeydown = e => {
    if (
        e.target === drop &&
        ['Enter', ' '].includes(e.key)
    ) {
        e.preventDefault();
        file.click();
    }
};

drop.ondragover = e => {
    e.preventDefault();
    drop.classList.add('over');
};

drop.ondragleave = () => {
    drop.classList.remove('over');
};

drop.ondrop = e => {
    e.preventDefault();

    drop.classList.remove('over');

    if (e.dataTransfer.files.length) {
        const dt = new DataTransfer();

        dt.items.add(e.dataTransfer.files[0]);

        file.files = dt.files;
    }
};

// Socket.IO Real-Time Communication

if (typeof io === 'function') {
    const socket = io();

    socket.on('connect', () => {
        $('connection').textContent = 'Live';
        load();
    });

    socket.on('disconnect', () => {
        $('connection').textContent = 'Offline';
        $('online').textContent = '—';
    });

    socket.on('online_users', count => {
        $('online').textContent = count;
    });

    socket.on('item_created', item => {
        activity(
            'New image uploaded: ' +
            (item?.title || 'Image')
        );

        load();
    });

    socket.on('item_deleted', () => {
        activity('Image deleted');
        load();
    });

    socket.on('item_updated', () => {
        activity('Image updated');
        load();
    });

    socket.on('item_liked', () => {
        load();
    });
}
// Weather API Integration

async function loadWeather() {
    try {
        const weather = await api('/weather');

        $('extra').textContent =
            weather.city + ' | ' +
            weather.temperature + ' °C';

    } catch (error) {
        $('extra').textContent =
            'Weather data unavailable.';
    }
}

// Initial Loading

load();
loadWeather();