// =========================
// INTRO LOADING
// =========================

setTimeout(() => {

  document.getElementById("intro").style.display = "none";

  document
    .getElementById("loginPage")
    .classList.remove("hidden");

}, 6000);


// =========================
// CYBER DRAGON ANIMATION
// =========================

const canvas = document.getElementById("dragonCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let dragonX = -300;

let particles = [];


// =========================
// CREATE FIRE PARTICLES
// =========================

function createFire(){

  for(let i = 0; i < 12; i++){

    particles.push({

      x: dragonX + 260,
      y: canvas.height / 2,

      size: Math.random() * 10 + 3,

      speedX: Math.random() * 8 + 2,

      speedY: (Math.random() - 0.5) * 6,

      alpha: 1,

      glow: Math.random() * 30

    });

  }

}


// =========================
// DRAW DRAGON
// =========================

function drawDragon(){

  // Dragon Body

  ctx.beginPath();

  ctx.strokeStyle = "#00ff00";

  ctx.lineWidth = 10;

  ctx.shadowBlur = 30;

  ctx.shadowColor = "#00ff00";

  ctx.moveTo(dragonX, canvas.height / 2);

  for(let i = 0; i < 30; i++){

    ctx.lineTo(

      dragonX + i * 20,

      canvas.height / 2 +
      Math.sin(i * 0.5 + dragonX * 0.03) * 40

    );

  }

  ctx.stroke();


  // Dragon Head

  ctx.beginPath();

  ctx.fillStyle = "#00ff00";

  ctx.arc(

    dragonX + 250,
    canvas.height / 2,

    30,

    0,
    Math.PI * 2

  );

  ctx.fill();


  // Red Eye

  ctx.beginPath();

  ctx.fillStyle = "red";

  ctx.shadowBlur = 20;

  ctx.shadowColor = "red";

  ctx.arc(

    dragonX + 260,
    canvas.height / 2 - 10,

    5,

    0,
    Math.PI * 2

  );

  ctx.fill();


  // Fire Breath

  createFire();

}


// =========================
// DRAW FIRE
// =========================

function drawFire(){

  particles.forEach((p, index) => {

    ctx.beginPath();

    const gradient = ctx.createRadialGradient(

      p.x,
      p.y,
      0,

      p.x,
      p.y,
      p.size

    );

    gradient.addColorStop(
      0,
      `rgba(0,255,0,${p.alpha})`
    );

    gradient.addColorStop(
      1,
      "rgba(0,255,0,0)"
    );

    ctx.fillStyle = gradient;

    ctx.shadowBlur = p.glow;

    ctx.shadowColor = "#00ff00";

    ctx.arc(

      p.x,
      p.y,

      p.size,

      0,
      Math.PI * 2

    );

    ctx.fill();


    // Movement

    p.x += p.speedX;

    p.y += p.speedY;

    p.alpha -= 0.02;


    // Remove old particles

    if(p.alpha <= 0){

      particles.splice(index, 1);

    }

  });

}


// =========================
// ANIMATE DRAGON
// =========================

function animateDragon(){

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  drawDragon();

  drawFire();

  dragonX += 4;

  if(dragonX > canvas.width + 300){

    dragonX = -300;

  }

  requestAnimationFrame(
    animateDragon
  );

}

animateDragon();


// =========================
// LOGIN SYSTEM
// =========================

function login(){

  const username =
    document.getElementById("username").value;

  const password =
    document.getElementById("password").value;

  if(username && password){

    document
      .getElementById("loginPage")
      .classList.add("hidden");

    document
      .getElementById("dashboard")
      .classList.remove("hidden");

  }

  else{

    alert("Enter Username & Password");

  }

}


// =========================
// SECTION SWITCH
// =========================

function showSection(sectionId){

  document
    .getElementById("chatSection")
    .classList.add("hidden");

  document
    .getElementById("pptSection")
    .classList.add("hidden");

  document
    .getElementById(sectionId)
    .classList.remove("hidden");

}


// =========================
// VOICE INPUT
// =========================

function startVoice(){

  if(!('webkitSpeechRecognition' in window)){

    alert("Voice Recognition Not Supported");

    return;

  }

  const recognition =
    new webkitSpeechRecognition();

  recognition.lang = "en-US";

  recognition.start();

  recognition.onresult = function(event){

    document.getElementById("userInput").value =

      event.results[0][0].transcript;

  };

}


// =========================
// SEND MESSAGE
// =========================

async function sendMessage(){

  const input =
    document.getElementById("userInput");

  const chatBox =
    document.getElementById("chatBox");

  const message = input.value;

  if(message.trim() === "") return;


  // Sound Effect

  document
    .getElementById("sendSound")
    .play();


  // User Message

  chatBox.innerHTML += `

    <div class="user-message">
      ${message}
    </div>

  `;

  input.value = "";


  // AI Loading

  const loading = document.createElement("div");

  loading.className = "ai-message";

  loading.innerHTML = "BLACKSKY.AI typing...";

  chatBox.appendChild(loading);

  chatBox.scrollTop = chatBox.scrollHeight;


  try{

    const response = await fetch(
      "http://localhost:5000/chat",
      {

        method: "POST",

        headers:{
          "Content-Type":"application/json"
        },

        body: JSON.stringify({
          message: message
        })

      }
    );

    const data = await response.json();

    loading.remove();

    typingEffect(
      data.reply,
      chatBox
    );

  }

  catch(error){

    loading.innerHTML =
      "Server Error";

  }

}


// =========================
// TYPING EFFECT
// =========================

function typingEffect(text, chatBox){

  let i = 0;

  const div =
    document.createElement("div");

  div.className = "ai-message";

  chatBox.appendChild(div);

  const interval = setInterval(() => {

    div.innerHTML += text.charAt(i);

    i++;

    chatBox.scrollTop =
      chatBox.scrollHeight;

    if(i >= text.length){

      clearInterval(interval);

    }

  }, 20);

}


// =========================
// PPT GENERATOR
// =========================

async function generatePPT(){

  const topic =
    document.getElementById("topic").value;

  const slides =
    document.getElementById("slides").value;

  if(topic.trim() === ""){

    alert("Enter Topic");

    return;

  }

  const preview =
    document.getElementById("pptPreview");

  preview.innerHTML = `

    <div class="slide-preview">
      <h3>Generating PPT...</h3>
    </div>

  `;

  try{

    const response = await fetch(

      "http://localhost:5000/generate-ppt",

      {

        method:"POST",

        headers:{
          "Content-Type":"application/json"
        },

        body: JSON.stringify({

          topic: topic,
          slides: slides

        })

      }

    );

    const blob =
      await response.blob();

    const url =
      window.URL.createObjectURL(blob);

    const a =
      document.createElement("a");

    a.href = url;

    a.download =
      `${topic}.pptx`;

    a.click();

    preview.innerHTML = `

      <div class="slide-preview">

        <h3>PPT Generated Successfully</h3>

        <p>
          ${slides} Slides Created
        </p>

      </div>

    `;

  }

  catch(error){

    preview.innerHTML = `

      <div class="slide-preview">

        <h3>Error Generating PPT</h3>

      </div>

    `;

  }

}


// =========================
// RESPONSIVE CANVAS
// =========================

window.addEventListener("resize", () => {

  canvas.width = window.innerWidth;

  canvas.height = window.innerHeight;

});