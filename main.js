import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GlitchPass } from 'three/addons/postprocessing/GlitchPass.js';
import { products } from './products.js';

// --- State ---
let exp = parseInt(localStorage.getItem('sl_exp') || '0');
let orders = JSON.parse(localStorage.getItem('sl_orders') || '[]');
const WHATSAPP_NUMBER = "6582013679";

// --- Three.js ---
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const particleCount = 2000;
const geometry = new THREE.CircleGeometry(0.02, 6);
const material = new THREE.MeshBasicMaterial({ 
    color: 0x9333ea, 
    transparent: true, 
    opacity: 0.6,
    blending: THREE.AdditiveBlending 
});
const instancedMesh = new THREE.InstancedMesh(geometry, material, particleCount);
const dummy = new THREE.Object3D();
const particlesData = [];

for (let i = 0; i < particleCount; i++) {
    const x = (Math.random() - 0.5) * 15;
    const y = (Math.random() - 0.5) * 15;
    const z = (Math.random() - 0.5) * 10;
    const speed = 0.01 + Math.random() * 0.02;
    particlesData.push({ x, y, z, speed });
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    instancedMesh.setMatrixAt(i, dummy.matrix);
}
scene.add(instancedMesh);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
composer.addPass(bloomPass);
const glitchPass = new GlitchPass();
glitchPass.enabled = false;
composer.addPass(glitchPass);

function animate() {
    requestAnimationFrame(animate);
    for (let i = 0; i < particleCount; i++) {
        const p = particlesData[i];
        p.y += p.speed;
        if (p.y > 7.5) p.y = -7.5;
        dummy.position.set(p.x, p.y, p.z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    composer.render();
}
animate();

// --- Logic ---
window.renderShop = (category = 'games') => {
    const appRouter = document.getElementById('app-router');
    appRouter.innerHTML = `
        <div class="w-full flex justify-center gap-8 mb-10 sticky top-0 bg-black/50 py-4 z-30 backdrop-blur-md">
            <button onclick="window.renderShop('games')" class="text-2xl font-bold tracking-widest ${category === 'games' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-gray-500'} hover:text-white transition-colors pb-2">GAMES</button>
            <button onclick="window.renderShop('apps')" class="text-2xl font-bold tracking-widest ${category === 'apps' ? 'text-purple-400 border-b-2 border-purple-500' : 'text-gray-500'} hover:text-white transition-colors pb-2">APPS</button>
        </div>
        <div id="items-grid" class="flex flex-wrap justify-center gap-8 w-full pb-20"></div>
    `;
    const grid = document.getElementById('items-grid');
    products[category].forEach(product => {
        const card = document.createElement('div');
        card.className = 'hud-border p-6 w-72 flex flex-col items-center gap-4 hover:scale-105 transition-transform cursor-pointer pop-in';
        card.innerHTML = `
            <img src="${product.logo}" class="w-20 h-20 object-contain" alt="${product.name}">
            <h3 class="text-xl font-bold ${category === 'games' ? 'text-blue-300' : 'text-purple-300'}">${product.name.toUpperCase()}</h3>
            <div class="w-full space-y-2">
                ${product.packages.map(pkg => `
                    <button onclick="window.placeOrder('${product.name}', '${pkg.name}', '${pkg.price}', '${category}')" class="level-up-btn relative w-full bg-blue-900/20 border border-blue-500/30 p-2 text-sm hover:bg-blue-500/20 transition-all overflow-hidden group">
                        <div class="level-up-flare"></div>
                        <div class="flex justify-between items-center relative z-10 pointer-events-none">
                            <span>${pkg.name}</span>
                            <span class="text-yellow-400 font-bold">${pkg.price}</span>
                        </div>
                    </button>
                `).join('')}
            </div>
        `;
        grid.appendChild(card);
    });
    triggerGlitch(0.2);
};

window.placeOrder = (game, pkg, price, category) => {
    orders.push({ id: Date.now(), game, package: pkg, price, category, status: 'PENDING', timestamp: new Date().toLocaleString() });
    localStorage.setItem('sl_orders', JSON.stringify(orders));
    triggerGlitch(0.5);
    alert("ORDER RECORDED IN SYSTEM.");
};

function triggerGlitch(duration) {
    glitchPass.enabled = true;
    glitchPass.goWild = true;
    setTimeout(() => { glitchPass.enabled = false; glitchPass.goWild = false; }, duration * 1000);
}

// ARISE
let buffer = "";
window.addEventListener('keydown', e => {
    buffer += e.key.toUpperCase();
    if (buffer.endsWith('ARISE')) {
        const s = bloomPass.strength;
        bloomPass.strength = 12;
        document.body.classList.add('arise-pulse');
        const ov = document.createElement('div');
        ov.className = 'fixed inset-0 bg-purple-900/40 pointer-events-none z-[100]';
        document.body.appendChild(ov);
        setTimeout(() => { bloomPass.strength = s; document.body.classList.remove('arise-pulse'); ov.remove(); }, 2500);
        buffer = "";
    }
    if (buffer.length > 20) buffer = buffer.slice(-20);
});

// Admin
const modal = document.getElementById('admin-modal');
const dash = document.getElementById('admin-dashboard');
document.getElementById('admin-btn').onclick = () => modal.classList.remove('hidden');
window.closeAdmin = () => modal.classList.add('hidden');
window.loginAdmin = () => {
    if (document.getElementById('admin-code').value === '7784') { modal.classList.add('hidden'); dash.classList.remove('hidden'); renderAdmin(); }
    else alert("DENIED");
};
window.logoutAdmin = () => dash.classList.add('hidden');

function renderAdmin() {
    const list = document.getElementById('orders-list');
    list.innerHTML = orders.length ? '' : '<div class="text-gray-500 text-center">EMPTY</div>';
    orders.forEach((o, i) => {
        const div = document.createElement('div');
        div.className = `hud-border p-6 flex justify-between items-center ${o.status === 'APPROVED' ? 'opacity-50 border-green-500' : ''}`;
        div.innerHTML = `
            <div>
                <div class="text-xs text-gray-400">${o.timestamp}</div>
                <div class="text-xl font-bold ${o.category === 'games' ? 'text-blue-400' : 'text-purple-400'}">${o.game}</div>
                <div class="text-sm">${o.package} - ${o.price}</div>
                <div class="text-[10px] mt-2 ${o.status === 'APPROVED' ? 'text-green-500' : 'text-yellow-500'}">STATUS: ${o.status}</div>
            </div>
            ${o.status === 'PENDING' ? `<button onclick="window.approveOrder(${i})" class="bg-green-600/20 border border-green-500 px-6 py-2 text-green-400">APPROVE</button>` : ''}
        `;
        list.appendChild(div);
    });
}

window.approveOrder = i => {
    orders[i].status = 'APPROVED';
    localStorage.setItem('sl_orders', JSON.stringify(orders));
    if (orders[i].category === 'games') {
        exp++; localStorage.setItem('sl_exp', exp); updateUI(); modal.classList.remove("hidden");
        if (exp % 20 === 0 && exp > 0) alert("REWARD: 500 IN-GAME CURRENCY!");
    }
    renderAdmin();
};

function updateUI() {
    const d = exp % 20;
    document.getElementById('exp-bar').style.width = `${(d / 20) * 100}%`;
    document.getElementById('exp-val').innerText = d;
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight); composer.setSize(window.innerWidth, window.innerHeight);
});

renderShop();
updateUI(); modal.classList.remove("hidden");
