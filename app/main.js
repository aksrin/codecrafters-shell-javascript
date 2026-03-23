const path = require("path");
const readline = require("readline");
const process=require("process");
const child_process=require("child_process");
const fs=require("fs");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "$ ",
});

// TODO: Uncomment the code below to pass the first stage
const commands=["echo","exit","type","pwd","cd"];
function ask(){
  rl.question("$ ",(userResponse)=>{
    if (userResponse=='exit'){
      process.exit()
    }
    else if (userResponse.substring(0,5)=='echo '){
      console.log(userResponse.substring(5));
      ask();
    }
    else if (userResponse.substring(0,5)=='type '){
      if (commands.includes(userResponse.substring(5))){
        console.log(`${userResponse.substring(5)} is a shell builtin`);
        ask();
      }
      else{
        let foundExecutableFile=false;
        const paths=process.env.PATH.split(path.delimiter);
        for (const element of paths){
          try{
            let filenames=fs.readdirSync(element);
            for (const fileName of filenames){
              if ((fileName==userResponse.substring(5))){
                fs.accessSync(path.join(element,fileName), fs.constants.X_OK);
                foundExecutableFile=true;
                console.log(`${userResponse.substring(5)} is ${element}/${fileName}`);
                ask();
                return;
              }
            }
          }
          catch{}
        }
        if(foundExecutableFile==false){
          console.log(`${userResponse.substring(5)}: not found`);
          ask();
        }
      }
    }
    else if (userResponse=='pwd'){
      console.log(process.cwd());
      ask();
    }
    else if (userResponse.substring(0,3)=='cd '){
      if (userResponse.substring(3)=='~'){
        process.chdir(process.env.HOME);
        ask();
      }
      else if(fs.existsSync(userResponse.substring(3))){
        process.chdir(userResponse.substring(3));
        ask();
      }
      else{
        console.log(`cd: ${userResponse.substring(3)}: No such file or directory`);
        ask();
      }
    }
    else{
      const paths=process.env.PATH.split(path.delimiter);
      for (const element of paths){
        try{
          let filenames=fs.readdirSync(element);
          for (const fileName of filenames){
            if ((fileName==userResponse.split(" ")[0])){
              fs.accessSync(path.join(element,fileName), fs.constants.X_OK);
              let commandArguments=userResponse.split(" ").slice(1);
              let commandRun=child_process.spawn(fileName,commandArguments,{cwd: element});
              commandRun.stderr.on("data", (error)=>{console.log(error)});
              commandRun.stdout.on("data",(data)=>{process.stdout.write(data.toString())});
              commandRun.on('close',()=>{
                ask();
              })
              return;
            }
          }
        }
        catch{}
      }
      console.log(`${userResponse}: command not found`);
      ask();
    }
  });
}
ask();