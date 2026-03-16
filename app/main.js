const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "$ ",
});

// TODO: Uncomment the code below to pass the first stage
function ask(){
  rl.question("$ ",(userResponse)=>{
    if (userResponse=='exit'){
      process.exit()
    }
    else if (userResponse.substring(0,5)=='echo '){
      console.log(userResponse.substring(5));
      ask();
    }
    else{
      console.log(`${userResponse}: command not found`);
      ask();
    }
  });
}
ask();