//board
let board;
const rowCount = 21;
const columnCount= 19;
const titleSize= 32;
const boardWidth= columnCount*titleSize
const boardHeight= rowCount*titleSize

class Block {
    constructor(image, x, y, width, height) {
        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.startX = x;
        this.startY = y;

        this.direction = 'R';
        this.nextDirection = 'R';
        this.velocityX= 0;
        this.velocityY= 0;
    }

        updateDirection(direction) {
            const prevDirection = this.direction;
            this.direction = direction;
            this.updateVelocity();
            this.x += this.velocityX;
            this.y += this.velocityY;
            this.nextDirection = direction;
    


            for (let wall of walls.values()) {
                if (collision(this, wall)) {
                    this.x -= this.velocityX;
                    this.y -= this.velocityY;
                    this.direction = prevDirection;
                    this.updateVelocity();
                    return;
                }
            }
        }




        
        updateVelocity(){
            if(this.direction == 'U') {
                this.velocityX = 0;
                this.velocityY = -titleSize/4;

            }
            else if(this.direction == 'D') {
                this.velocityX = 0;
                this.velocityY = titleSize/4;
                
            }
            else if(this.direction == 'L') {
                this.velocityX = -titleSize/4;
                this.velocityY = 0;                
            }
            else if(this.direction == 'R') {
                this.velocityX = titleSize/4;
                this.velocityY = 0;                
            }
        }

        reset() {
            this.x = this.startX;
            this.y = this.startY;
        }
            
    } // Closes the Block class





let context;

//images
let orcaImage;
let whaleImage;
let cherryImage;
let wallImage;

//X = wall, O = skip, W = whale, ' ' = food
//enemies: k = orca
const tileMap = [
    "XXXXXXXXXXXXXXXXXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X                 X",
    "X XX X XXXXX X XX X",
    "X    X   k   X    X",
    "XXXX XXXX XXXX XXXX",
    "OOOX X   k   X XOOO",
    "XXXX X XX XX X XXXX",
    "O      k   k      O",
    "XXXX X XXXXX X XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXXXX X XXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X  X     W     X  X",
    "XX X X XXXXX X X XX",
    "X    X   X   X    X",
    "X XXXXXX X XXXXXX X",
    "X                 X",
    "XXXXXXXXXXXXXXXXXXX" 
];

const walls = new Set();
const foods = new Set();
const enemies = new Set();
let whale;

const directions= ['U', 'D', 'L', 'R']; //up down left right
let score = 0;
let lives = 3;
let gameOver = false;

window.onload = function () {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d"); //used for drawing on the board

    loadImages();
     whaleImage.onload = function () {     
    loadMap();
 //  console.log(walls.size);
 //  console.log(foods.size);
 //   console.log(enemies.size);
    
    for (let enemy of enemies.values()) {
        const newDirection = directions[Math.floor(Math.random()*4)]; //0-3
        enemy.updateDirection(newDirection);
    }
    update();
    document.addEventListener("keyup", moveWhale);

}   


}



function loadImages() {
    wallImage = new Image();
    wallImage.src = "./wall.png";
    orcaImage = new Image();
    orcaImage.src = "./ORCA.jpg";
    sharkImage = new Image();
    sharkImage.src = "./shark.jpg";
    whaleImage = new Image();
    whaleImage.src = "./whale 1.jpg"
   

    whaleUpImage = new Image();
    whaleUpImage.src = "./whale 3.jpg";
    whaleDownImage = new Image();
    whaleDownImage.src = "./whale 4.jpg";
    whaleLeftImage = new Image();
    whaleLeftImage.src = "./whale 1.jpg";
    whaleRightImage = new Image();
    whaleRightImage.src = "./whale 2.jpg";

} 

function loadMap() {
    walls.clear();
    foods.clear();
    enemies.clear();

    for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < columnCount; c++) {
            const row= tileMap[r];
            const tileMapChar = row[c];

            const x= c*titleSize;
            const y= r*titleSize;

            if (tileMapChar == 'X') { //block wall
                const wall = new Block(wallImage, x, y, titleSize, titleSize );    
                walls.add(wall);
                
            }
                   else if (tileMapChar == 'k') { //orca
                const orca = new Block(orcaImage, x, y, titleSize, titleSize);
                enemies.add(orca);
                 }
                 else if (tileMapChar == 'W') { //whale
                    whale = new Block(whaleImage, x, y, titleSize, titleSize);
                }
                else if (tileMapChar == ' ') { //empty is food
                    const food= new Block(null, x + 14, y + 14,4, 4);
                    foods.add(food);

                }
        }
    }
}


function update() {
   if (gameOver) {
    return;
   }
    move();
    draw();
    setTimeout(update, 50); //20 FPS 1 -> 1000ms/20 = 50
}

function draw() {
    context.clearRect(0, 0, board.width, board.height);
    context.drawImage(whale.image, whale.x, whale.y, whale.width, whale.height);
    for (let enemy of enemies.values()) {
        context.drawImage(enemy.image, enemy.x, enemy.y, enemy.width, enemy.height);
    }
    for (let wall of walls.values()) {
        context.drawImage(wall.image, wall.x, wall.y, wall.width, wall.height);
    }
    context.fillStyle="red";
    for (let food of foods.values()) {
        context.fillRect(food.x, food.y, food.width, food.height);

      }  //score
context.fillStyle = "red";
context.font="14px sans-serif";
if (gameOver) {
    context.fillText("Game Over: " + String(score), titleSize/2, titleSize/2);
    }

else {
    context.fillText("x" + String(lives) + "" + String(score), titleSize/2, titleSize/2);

}

} // closes draw()

function move(){
    // check food collision
let foodEaten = null;
for (let food of foods.values()) {
    if (collision(whale, food)) {
        foodEaten = food;
        score += 10;
        break;
    }
}

foods.delete(foodEaten);

//next level
if (foods.size ==0) {
    loadMap();
    resetPositions();
}
    whale.x += whale.velocityX;
    whale.y += whale.velocityY;

    //check wall collisions
    for (let wall of walls.values()) {
        if (collision(whale,wall)) {
            whale.x -= whale.velocityX;
            whale.y -= whale.velocityY;
            break;
        }
    }

    // check enemy collision
    for (let enemy of enemies.values()) {
        if (collision (enemy, whale)) {
            lives -= 1;
            if (lives == 0) {
                gameOver = true;
                return;
            }
            resetPositions();
        }

        if (enemy.y == titleSize*9 && enemy.direction != 'U' && enemy.direction != 'D') {
            enemy.updateDirection('U');
        }
        enemy.x += enemy.velocityX;
        enemy.y += enemy.velocityY;

        for (let wall of walls.values()) {
            if (collision(enemy, wall)) {
                enemy.x -= enemy.velocityX;
                enemy.y -= enemy.velocityY;
                const newDirection = directions[Math.floor(Math.random()*4)];
                enemy.updateDirection(newDirection);

            }
        } 
    }
}



function moveWhale(e) {
   if (gameOver) {
    loadMap();
    resetPositions();
    lives = 3;
    score = 0;
    gameOver = false;
    update(); //restart game loop
    return;
   }
    if (e.code == "ArrowUp" || e.code == "KeyW"){
        whale.updateDirection('U');
    }
       else if (e.code == "ArrowDown" || e.code == "KeyS"){
        whale.updateDirection('D');
    }
      else if (e.code == "ArrowLeft" || e.code == "KeyA"){
        whale.updateDirection('L');
    }
      else if (e.code == "ArrowRight" || e.code == "KeyD"){
        whale.updateDirection('R');
    }

    //update whale images
    if (whale.direction == 'U') {
        whale.image = whaleUpImage;
    }
    else if (whale.direction == 'D') {
        whale.image = whaleDownImage;
    }
    else if (whale.direction == 'L') {
        whale.image = whaleLeftImage;
    }
    else if (whale.direction == 'R') {
        whale.image = whaleRightImage;
    }
}


function collision(a,b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}   

function resetPositions() {
    whale.reset();
    whale.velocityX = 0;
    whale.velocityY = 0;
    for (let enemy of enemies.values()) {
        enemy.reset();
        const newDirection = directions[Math.floor(Math.random()*4)];
        enemy.updateDirection (newDirection);
    }

}

