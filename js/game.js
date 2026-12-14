//simbolicke konstante - parametri igre
const BRICK_COUNT = 50;
const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const BALL_START_SPEED = 3; 

//boje redaka
const BRICK_COLORS = [
    "rgb(153, 51, 0)",      
    "rgb(255, 0, 0)",     
    "rgb(255, 153, 204)",   
    "rgb(0, 255, 0)",       
    "rgb(255, 255, 153)"    
];

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");  

let gameState = "start"; //prvo stanje igre, start playing gameOver
let score = 0;   

let bestScore = 0;
const savedBest = localStorage.getItem("breakoutBestScore");
if (savedBest !== null) {
    bestScore = Number(savedBest); // pretvara spremljeni tekst u broj jer le u localstorage string
}

const paddle = {  //palica
    width: 150,   //min 25 puta 10
    height: 15,
    x: 0,
    y: 0,
    speed: 7   //br piksela u 1 koraku
};

const ball = {  //45 kut znaci da su x i y jednakog iznos   
    size: 10, //stranica kvadrata
    x: 0,
    y: 0,
    dx: 0,  //pomak po x osi u jednom koraka- neg je lijevo
    dy: 0 // - = gore, + = dolje
};

let bricks = [];   //polje za sve objekte-cigle

paddle.x = (canvas.width) / 2;    //pocetak palice
paddle.y = canvas.height - 30;   // visina na platnu

//tipke
let leftKey = false;
let rightKey = false;

//frame- korak animacije, izbrise izracuna pa ponovo narcta

function drawStartScreen() {
    const centerX = canvas.width / 2;    //sredina po x
    const centerY = canvas.height / 2;

    //naslov
    context.font = "bold 36px Verdana";
    context.fillStyle = "white";
    context.textAlign = "center";   //koji dio teksta se postavo na anchor point 
    context.textBaseline = "middle";  //po y
    context.fillText("BREAKOUT", centerX, centerY);  //koordinate

    context.font = "bold italic 18px Verdana";
    context.fillStyle = "white";
    context.textAlign = "center";   //po x
    context.textBaseline = "top";  //po y stavi na gornji rub
    context.fillText("Press SPACE to begin", centerX, centerY + 18 + 10); //10 razmaka i 18 36/2 - pol visina naslova
}

//crta pravokutnik kao neki 3D efekt
function draw3DRect(x, y, width, height, color) {
    context.save(); //sprema trenutni kontekst
    context.shadowBlur = 10;            //jacina sjene
    context.shadowColor = "gray";
    context.fillStyle = color;     
    context.fillRect(x, y, width, height);   //Canvas automatski iscrta sjenu
    context.restore();                  //vraća postavke od prije save() da se sjena ne prijmeni na ostalo
}

function drawPaddle() {
    draw3DRect(paddle.x, paddle.y, paddle.width, paddle.height, "white");  
}

function resetBall() {  //zadaje pocetni smjer i crta lopticu na pocetku skroz
    ball.x = paddle.x + paddle.width / 2 - ball.size / 2;
    ball.y = paddle.y - ball.size;  //rub palice

    if (Math.random() < 0.5) {  //50% sanse tu ide lijevo
        ball.dx = -BALL_START_SPEED;
    } else {
        ball.dx = BALL_START_SPEED; //ince desno
    }
    ball.dy = -BALL_START_SPEED;  //uvijek gore, uvijek je dx = dy(iznos)
}

function drawBall() {
    draw3DRect(ball.x, ball.y, ball.size, ball.size, "white");   //bijela loptica sa sjenom
}

function createBricks() {
    bricks = [];

    for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLUMNS; col++) {
            bricks.push({
                x: 65 + col * 80, //65 = lijevi razmak, 80 = širina cigle 50 + razmak 30
                y: 60 + row * 35, //60 = y prvog retka, 35 =visina 20 + razmak 15
                width: 50,  //širina 
                height: 20,  //visina 
                color: BRICK_COLORS[row],      
                visible: true  //na pocetku sve 
            });
        }
    }
}

function drawBricks() {
    for (let i = 0; i < bricks.length; i++) {  
        const brick = bricks[i];
        if (brick.visible) {
            draw3DRect(brick.x, brick.y, brick.width, brick.height, brick.color);   
            //context.fillStyle = brick.color;
            //context.fillRect(brick.x, brick.y, brick.width, brick.height);   
        }
    }
}


function drawScores() {
    context.fillStyle = "white";                                
    context.textBaseline = "top";

    context.textAlign = "left";                                 
    context.fillText("Score: " + score, 20, 20);

    context.textAlign = "right";
    context.fillText("Max: " + bestScore, canvas.width - 100, 20); 
}

function drawEndMessage(text) {
    context.font = "bold 40px Verdana";
    context.fillStyle = "yellow";                                       
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2);
}

//vraca jel se loptica sudarila s prav - cigla/palica
function ballHits(rect) {
    return ball.x < rect.x + rect.width &&          //lijevi rub loptice je lijevo od desnog ruba
           ball.x + ball.size > rect.x &&
           ball.y < rect.y + rect.height &&         //gornji rub loptice je iznad donjeg ruba pravokutnika
           ball.y + ball.size > rect.y;             
}

//sudar loptice sa ciglama
function checkBrickCollisions(prevX, prevY) {
    for (let i = 0; i < bricks.length; i++) {
        const brick = bricks[i];                     
        if (brick.visible && ballHits(brick)) {   

            brick.visible = false;                 
            score++;   
            
            if (score > bestScore) {          
                bestScore = score;
                localStorage.setItem("breakoutBestScore", bestScore);
            }

            //pozicija prije sudara jel bila ispod ili iznad tj lijevo desno
            const wasUpDown = prevX < brick.x + brick.width && prevX + ball.size > brick.x;
            const wasLetrRight = prevY < brick.y + brick.height && prevY + ball.size > brick.y;

            if (wasUpDown) {
                ball.dy = -ball.dy;         //ak je lupila dolje il gore
            } else if (wasLetrRight) {       
                ball.dx = -ball.dx;       
            } else { //inace kut  i povecava v
                ball.dx = -ball.dx * 1.1;   
                ball.dy = -ball.dy * 1.1;  
            }

            break; //1 korak 1 cggla
        }
    }
}

//racunamo stanje igre kak s emijenja
function updateGame() {
    if (gameState === "playing") {   //dok igramo racunamo
        if (leftKey) {  //ako je lijeva tipka pritisnuta
            paddle.x -= paddle.speed; //u lijevo 
        }  
        if (rightKey) {
            paddle.x += paddle.speed;
        }
        if(paddle.x < 0) { //ako izade van
            paddle.x =0; 
        }
        if( paddle.x > canvas.width - paddle.width) {//ako izade desno
          paddle.x = canvas.width - paddle.width;
        }

        const prevX = ball.x;   //pamti x loptice prije pomaka- da skuzimo s koje smo strane lupili
        const prevY = ball.y;  
        
        ball.x += ball.dx;  //pomicanje loptice
        ball.y += ball.dy;

        if(ball.x < 0 ){  //lijevi rub
            ball.x = 0;
            ball.dx = -ball.dx;  //promjena smjera
        }
        if(ball.x + ball.size > canvas.width){   //desni
            ball.x = canvas.width - ball.size;
            ball.dx = -ball.dx;  
        }
        if(ball.y < 0){  //gore
            ball.y = 0;
            ball.dy = -ball.dy;  
        }
        if(ball.y + ball.size > canvas.height){  //dolje
            gameState = "gameOver";  //ak izade dolje
        }
        checkBrickCollisions(prevX, prevY);   

        //sudar a palicom
        if (ballHits(paddle) && ball.dy > 0) {   //lopta dira palicu i ide dolje
            ball.y = paddle.y - ball.size;
            ball.dy = -ball.dy;     //sad gore ide
        }

        if (score === BRICK_COUNT) { 
            gameState = "win";       
        }
    }
}

//trenutno stanje igre na canvas u svakom koraku
function drawGame() {
    context.clearRect(0, 0, canvas.width, canvas.height); //ocisti canvas prije crtanja

    if (gameState === "start") {                
        drawStartScreen();
    } else { 
        drawBricks();
        drawPaddle();
        drawScores();

        if (gameState === "playing") { //dok igra traje
            drawBall(); //crta lopticu
        } else if (gameState === "gameOver") {
            drawEndMessage("GAME OVER");
        } else if (gameState === "win") {
            drawEndMessage("YOU WIN!");
        }
    }
}

function gameLoop(){
    updateGame();   //izracunaj nove polozaje i kolizije
    drawGame(); //obrisi i nacrtaj sve na canvas
}


document.addEventListener("keydown", function(event) {
    if (event.code === "Space" && gameState === "start") {  //na pocetku smo i stisnemo space 
        gameState = "playing";  //promjena stanja
        createBricks();  //napravi cigle na pocetku
        score = 0;        
        resetBall();  //postavi lopticu

    }
    if (event.code === "ArrowLeft") {  //pritisnuta lijeva str
        leftKey = true;
    }
    if (event.code === "ArrowRight") {
        rightKey = true;
    }
});

document.addEventListener("keyup", function(event) {  //svaki put kad se tipka otpusti
    if (event.code === "ArrowLeft") {
        leftKey = false;
    }
    if (event.code === "ArrowRight") {
        rightKey = false;
    }
});

setInterval(gameLoop, 20);  //gameloop svakih 20ms, 50 puta u sekundi