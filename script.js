// Player Data
const players = [
    { id: 'p1', name: 'عماد', rating: 72, position: 'GK', role: 'جون', x: 50, y: 90, image: '' }, // No image provided for Emad
    { id: 'p2', name: 'عمار', rating: 91, position: 'RB', role: 'دفاع يمين', x: 80, y: 75, image: 'images/ammar.png' },
    { id: 'p3', name: 'الغيطاني', rating: 93, position: 'LB', role: 'دفاع شمال', x: 20, y: 75, image: 'images/ghitani.png' },
    { id: 'p4', name: 'حمودة', rating: 68, position: 'CM', role: 'وسط', x: 50, y: 50, image: 'images/hamoud.png' },
    { id: 'p5', name: 'الجميعي', rating: 72, position: 'RW', role: 'هجوم يمين', x: 75, y: 25, image: 'images/jamei.png' },
    { id: 'p6', name: 'بدوي', rating: 76, position: 'LW', role: 'هجوم شمال', x: 25, y: 25, image: 'images/badawi.png' }
];

// Tactical Options Dictionary
const tacticalOptions = {
    'الهجوم': ['توغل خلف الدفاع', 'مهاجم وهمي', 'محطة لعب', 'البقاء في الهجوم', 'عرضيات مبكرة'],
    'الدفاع': ['العودة للدفاع', 'البقاء في الأمام', 'قطع مسارات التمرير', 'ضغط عالي'],
    'التمركز': ['تغطية الأطراف', 'تغطية المنتصف', 'حرية في التحرك', 'الالتزام بالمركز']
};

let playerInstructions = {}; // Structure: { playerId: [selectedInstruction1, selectedInstruction2] }
let activePlayerId = null;

// DOM Elements
const welcomeModal = document.getElementById('welcomeModal');
const enterBtn = document.getElementById('enterBtn');
const appContainer = document.querySelector('.app-container');
const trophyGrid = document.getElementById('trophyGrid');
const pitch = document.getElementById('pitch');
const instructionModal = document.getElementById('instructionModal');
const instructionOptionsContainer = document.getElementById('instructionOptions');
const saveInstructionBtn = document.getElementById('saveInstructionBtn');
const closeInstructionBtn = document.getElementById('closeInstructionBtn');
const modalPlayerName = document.getElementById('modalPlayerName');

// Initialize
function init() {
    setupWelcome();
    renderTrophies();
    renderPlayers();
    setupInstructions();
}

function setupWelcome() {
    enterBtn.addEventListener('click', () => {
        welcomeModal.classList.remove('active');
        appContainer.classList.remove('hidden');
    });
}

function renderTrophies() {
    // 18 Trophies
    for (let i = 1; i <= 18; i++) {
        const trophy = document.createElement('div');
        trophy.className = 'trophy-item';

        // Add Image
        const img = document.createElement('img');
        img.src = 'images/trophy.png';
        img.alt = `دوري ${i}`;

        const tooltip = document.createElement('div');
        tooltip.className = 'trophy-tooltip';
        tooltip.innerText = `دوري رقم ${i}`;

        trophy.appendChild(img);
        trophy.appendChild(tooltip);
        trophyGrid.appendChild(trophy);
    }
}

function renderPlayers() {
    players.forEach(player => {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.id = player.id;

        card.style.left = `calc(${player.x}% - 45px)`; // Center anchor
        card.style.top = `calc(${player.y}% - 65px)`;

        // Image handling: Use photo if exists, otherwise placeholder emoji
        const imageContent = player.image
            ? `<img src="${player.image}" draggable="false">`
            : '👤';

        card.innerHTML = `
            <div class="card-face">
                <div class="instruction-indicator"></div>
                <div class="card-rating">${player.rating}</div>
                <div class="card-position">${player.position}</div>
                <div class="card-image-placeholder">${imageContent}</div>
                <div class="card-name">${player.name}</div>
            </div>
        `;

        // Interaction
        setupDrag(card);
        card.addEventListener('dblclick', () => openInstruction(player));

        let tapTimer;
        card.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) return;
            tapTimer = setTimeout(() => openInstruction(player), 800);
        });
        card.addEventListener('touchend', () => clearTimeout(tapTimer));

        pitch.appendChild(card);
    });
}

// Drag functionality
function setupDrag(element) {
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    const onMouseDown = (e) => {
        if (e.target.closest('.modal')) return;

        isDragging = true;

        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        startX = clientX;
        startY = clientY;

        const style = window.getComputedStyle(element);
        initialLeft = parseFloat(style.left);
        initialTop = parseFloat(style.top);

        element.style.transition = 'none';
        element.style.zIndex = 100;

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('touchmove', onMouseMove, { passive: false });
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('touchend', onMouseUp);
    };

    const onMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);

        const dx = clientX - startX;
        const dy = clientY - startY;

        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        const pitchRect = pitch.getBoundingClientRect();
        const w = 90;
        const h = 130;

        newLeft = Math.max(0, Math.min(newLeft, pitch.offsetWidth - w));
        newTop = Math.max(0, Math.min(newTop, pitch.offsetHeight - h));

        element.style.left = `${newLeft}px`;
        element.style.top = `${newTop}px`;
    };

    const onMouseUp = () => {
        if (!isDragging) return;
        isDragging = false;

        element.style.transition = 'transform 0.2s, box-shadow 0.2s';
        element.style.zIndex = 10;

        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('touchmove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('touchend', onMouseUp);
    };

    element.addEventListener('mousedown', onMouseDown);
    element.addEventListener('touchstart', onMouseDown, { passive: false });
}

// Instruction System
function openInstruction(player) {
    activePlayerId = player.id;
    modalPlayerName.innerText = `تعليمات: ${player.name}`;

    // Clear previous options
    instructionOptionsContainer.innerHTML = '';

    const currentInstructions = playerInstructions[player.id] || [];

    // Generate UI
    for (const [category, options] of Object.entries(tacticalOptions)) {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'instruction-group';

        const title = document.createElement('h4');
        title.innerText = category;
        groupDiv.appendChild(title);

        const chipsDiv = document.createElement('div');
        chipsDiv.className = 'chips-container';

        options.forEach(option => {
            const chip = document.createElement('div');
            chip.className = 'instruction-chip';
            chip.innerText = option;

            // Check if already selected
            if (currentInstructions.includes(option)) {
                chip.classList.add('selected');
            }

            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
            });

            chipsDiv.appendChild(chip);
        });

        groupDiv.appendChild(chipsDiv);
        instructionOptionsContainer.appendChild(groupDiv);
    }

    instructionModal.classList.add('active');
}

function saveInstruction() {
    if (activePlayerId) {
        // Gather selected chips
        const selectedChips = document.querySelectorAll('.instruction-chip.selected');
        const selectedValues = Array.from(selectedChips).map(chip => chip.innerText);

        playerInstructions[activePlayerId] = selectedValues;

        const card = document.getElementById(activePlayerId);
        if (selectedValues.length > 0) {
            card.classList.add('has-instructions');
        } else {
            card.classList.remove('has-instructions');
        }
    }
    closeInstruction();
}

function closeInstruction() {
    instructionModal.classList.remove('active');
    activePlayerId = null;
}

saveInstructionBtn.addEventListener('click', saveInstruction);
closeInstructionBtn.addEventListener('click', closeInstruction);

// Run
init();
