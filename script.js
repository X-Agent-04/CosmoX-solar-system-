let scene = new THREE.Scene();

// ⭐ Stars
let starsGeometry = new THREE.BufferGeometry();
let starsMaterial = new THREE.PointsMaterial({ color: 0xffffff });

let vertices = [];
for (let i = 0; i < 10000; i++) {
  vertices.push(
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000
  );
}
starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
scene.add(new THREE.Points(starsGeometry, starsMaterial));

// Camera
let camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.1, 2000);
camera.position.set(0, 40, 120);

// Renderer
let renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(window.devicePixelRatio * 0.7);
document.body.appendChild(renderer.domElement);

// Controls
let controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 💡 LIGHT FIX
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
let light = new THREE.PointLight(0xffffff, 2.5);
scene.add(light);

// 🌞 Sun
let sun = new THREE.Mesh(
  new THREE.SphereGeometry(10, 64, 64),
  new THREE.MeshBasicMaterial({ color:0xffcc33 })
);
scene.add(sun);

// Glow
let glow = new THREE.Mesh(
  new THREE.SphereGeometry(13, 64, 64),
  new THREE.MeshBasicMaterial({
    color:0xffaa00,
    transparent:true,
    opacity:0.4
  })
);
sun.add(glow);

// 🌍 Planets
let data = [
{ name:"Mercury", color:0xaaaaaa, size:1, dist:15, info:"Closest to Sun" },
{ name:"Venus", color:0xffcc88, size:1.5, dist:20, info:"Hottest planet" },
{ name:"Earth", color:0x2233ff, size:1.7, dist:25, info:"Only life planet" },
{ name:"Mars", color:0xff3300, size:1.3, dist:30, info:"Red planet" },
{ name:"Jupiter", color:0xffaa88, size:4, dist:40, info:"Largest planet" },
{ name:"Saturn", color:0xffddaa, size:3.5, dist:55, info:"Ring planet" },
{ name:"Uranus", color:0x66ccff, size:3, dist:70, info:"Ice giant" },
{ name:"Neptune", color:0x3366ff, size:3, dist:85, info:"Windy planet" }
];

let planets = [];
let speed = 0.002;

data.forEach(p=>{
  let mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.size, 48, 48),
    new THREE.MeshStandardMaterial({
      color:p.color,
      emissive:0x111111
    })
  );

  mesh.userData = p;
  scene.add(mesh);

  // Saturn ring
  if(p.name==="Saturn"){
    let ring = new THREE.Mesh(
      new THREE.RingGeometry(5,8,64),
      new THREE.MeshBasicMaterial({
        color:0xcccccc,
        side:THREE.DoubleSide
      })
    );
    ring.rotation.x = Math.PI/2;
    mesh.add(ring);
  }

  planets.push({ mesh, angle:Math.random(), dist:p.dist });
});

// 📊 Info
function showInfo(p){
  let box = document.getElementById("infoBox");
  box.style.display = "block";

  box.innerHTML = `
    <h2>${p.name}</h2>
    <p>${p.info}</p>
    <p>Distance: ${p.dist}</p>
    <p>Size: ${p.size}</p>
  `;
}

// Click
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();

window.addEventListener("click",(e)=>{
  mouse.x = (e.clientX/innerWidth)*2-1;
  mouse.y = -(e.clientY/innerHeight)*2+1;

  raycaster.setFromCamera(mouse,camera);
  let hit = raycaster.intersectObjects(planets.map(p=>p.mesh));

  if(hit.length>0){
    showInfo(hit[0].object.userData);
  }
});

// Animation
function animate(){
  requestAnimationFrame(animate);

  planets.forEach(p=>{
    p.angle += speed;
    p.mesh.position.x = Math.cos(p.angle)*p.dist;
    p.mesh.position.z = Math.sin(p.angle)*p.dist;
    p.mesh.rotation.y += 0.01;
  });

  controls.update();
  renderer.render(scene,camera);
}
animate();

// UI buttons
function speedUp(){ speed = 0.01; }
function slowDown(){ speed = 0.001; }

// Intro start
function startApp(){
  document.getElementById("intro").style.display = "none";
}
function closeInstructions(){
  document.getElementById("instructions").style.display = "none";
}
setTimeout(()=>{
  let box = document.getElementById("instructions");
  if(box) box.style.display = "none";
}, 5000);
function toggleAbout(){
  let panel = document.getElementById("aboutPanel");
  panel.style.display = panel.style.display === "flex" ? "none" : "flex";
}
// Loader hide
window.onload = ()=>{
  document.getElementById("loader").style.display = "none";
};

// Resize
window.addEventListener("resize",()=>{
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});