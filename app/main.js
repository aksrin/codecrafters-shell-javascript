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

function getRidOfTheBackSlashes(term){
  if (term.indexOf('\\')!==-1){
    term=term.slice(0,term.indexOf('\\'))+term.charAt(term.indexOf('\\')+1)+getRidOfTheBackSlashes(term.slice(term.indexOf('\\')+2));        
  }
  return (term);
}

function extractTerms(phrase){
  let i=0;
  let terms=[];
  let lastTermQuoted=false;
  let lastTermDoubleQuoted=false;
  while(i<phrase.length){
    if(phrase.charAt(i)=="'"){
      let nextQuote=phrase.slice(i+1).indexOf("'");
      if (nextQuote==-1){
        return(-1);
      }
      if (nextQuote==0){
        i=i+2;
        continue;
      }
      nextQuote=nextQuote+i+1;
      if (lastTermQuoted==true){
        terms[terms.length-1]=terms[terms.length-1]+phrase.slice(i+1,nextQuote);
      }
      else{
        terms.push(phrase.slice(i+1,nextQuote));
      }
      i=nextQuote+1;
      lastTermQuoted=true;
      lastTermDoubleQuoted=false;
      continue;
    }
    else if(phrase.charAt(i)=='"'){
      let nextQuote=phrase.slice(i+1).indexOf('"');
      if (nextQuote==-1){
        return(-1);
      }
      if (nextQuote==0){
        i=i+2;
        continue;
      }
      nextQuote=nextQuote+i+1;
      if (lastTermDoubleQuoted==true){
        terms[terms.length-1]=terms[terms.length-1]+phrase.slice(i+1,nextQuote);
      }
      else{
        terms.push(phrase.slice(i+1,nextQuote));
      }
      i=nextQuote+1;
      lastTermQuoted=false;
      lastTermDoubleQuoted=true;
      continue;
    }
    else if(phrase.charAt(i)==' '){
      i=i+1;
      lastTermQuoted=false;
      lastTermDoubleQuoted=false;
      continue;
    }
    else if(phrase.charAt(i)=='\\'){
      let nextSpace=phrase.slice(i+1).indexOf(' ');
      nextSpace=nextSpace+i+1;
      let term=''
      if(nextSpace==i){
        term=phrase.slice(i);
      }
      else{
        term=phrase.slice(i,nextSpace);
      }
      if (term.indexOf("''")!==-1){
        term=term.slice(0,term.indexOf("''"))+term.slice(term.indexOf("''")+2);        
      }
      if (term.indexOf('""')!==-1){
        term=term.slice(0,term.indexOf('""'))+term.slice(term.indexOf('""')+2);        
      }
      term=getRidOfTheBackSlashes(term);
      lastTermQuoted=false;
      lastTermDoubleQuoted=false;
      terms.push(term);
      if(nextSpace==i){
        return(terms);
      }
      else{
        i=nextSpace+1;
      }
      continue;
    }
    else{
      let nextSpace=phrase.slice(i+1).indexOf(' ');
      nextSpace=nextSpace+i+1;
      let term=''
      if(nextSpace==i){
        term=phrase.slice(i);
      }
      else{
        term=phrase.slice(i,nextSpace);
      }
      if (term.indexOf("''")!==-1){
        term=term.slice(0,term.indexOf("''"))+term.slice(term.indexOf("''")+2);        
      }
      if (term.indexOf('""')!==-1){
        term=term.slice(0,term.indexOf('""'))+term.slice(term.indexOf('""')+2);        
      }
      term=getRidOfTheBackSlashes(term);
      lastTermQuoted=false;
      lastTermDoubleQuoted=false;
      terms.push(term);
      if(nextSpace==i){
        return(terms);
      }
      else{
        i=nextSpace+1;
      }
    }
  }
  return(terms);
}

// TODO: Uncomment the code below to pass the first stage
const commands=["echo","exit","type","pwd","cd"];
function ask(){
  rl.question("$ ",(userResponse)=>{
    if (extractTerms(userResponse)==-1){
      console.log(`${userResponse}: command not found`);
      ask();
    }
    let terms = extractTerms(userResponse);
    if (userResponse=='exit'){
      process.exit()
    }
    else if (terms[0]=='echo'){
      console.log(terms.slice(1).join(' '));
      ask();
    }
    else if (terms[0]=='type'){
      if (commands.includes(terms[1])){
        console.log(`${terms[1]} is a shell builtin`);
        ask();
      }
      else{
        let foundExecutableFile=false;
        const paths=process.env.PATH.split(path.delimiter);
        for (const element of paths){
          try{
            let filenames=fs.readdirSync(element);
            for (const fileName of filenames){
              if ((fileName==terms[1])){
                fs.accessSync(path.join(element,fileName), fs.constants.X_OK);
                foundExecutableFile=true;
                console.log(`${terms[1]} is ${element}/${fileName}`);
                ask();
                return;
              }
            }
          }
          catch{}
        }
        if(foundExecutableFile==false){
          console.log(`${terms[1]}: not found`);
          ask();
        }
      }
    }
    else if (userResponse=='pwd'){
      console.log(process.cwd());
      ask();
    }
    else if (terms[0]=='cd'){
      if (terms[1]=='~'){
        process.chdir(process.env.HOME);
        ask();
      }
      else if(fs.existsSync(terms[1])){
        process.chdir(terms[1]);
        ask();
      }
      else{
        console.log(`cd: ${terms[1]}: No such file or directory`);
        ask();
      }
    }
    else{
      const paths=process.env.PATH.split(path.delimiter);
      for (const element of paths){
        try{
          let filenames=fs.readdirSync(element);
          for (const fileName of filenames){
            if ((fileName==terms[0])){
              fs.accessSync(path.join(element,fileName), fs.constants.X_OK);
              let commandArguments=terms.slice(1);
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