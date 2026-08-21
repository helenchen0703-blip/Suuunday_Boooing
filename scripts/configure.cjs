const fs = require("node:fs");
function validateEnvironmentId(value) { const result=String(value||"").trim(); if(!/^[a-zA-Z][a-zA-Z0-9-]{5,63}$/.test(result))throw new Error("环境 ID 格式不正确。"); return result; }
function validateApiBase(value) { const url=new URL(String(value||"").trim()); if(url.protocol!=="https:"||url.username||url.password)throw new Error("接口必须是没有账号密码的 HTTPS 地址。"); return url.href.replace(/\/$/,""); }
function configure(envId, apiBase) {
  const env=validateEnvironmentId(envId), api=validateApiBase(apiBase);
  const config={envId:env,functionRoot:"./functions",functions:[{name:"booking-api",timeout:10,runtime:"Nodejs18.15",handler:"index.main"}],hosting:{public:"./hosting",ignore:["config.example.js"]}};
  fs.writeFileSync("cloudbaserc.json",JSON.stringify(config,null,2)+"\n");
  fs.writeFileSync("hosting/config.js",`window.BOOKING_API_BASE = ${JSON.stringify(api)};\n`);
}
if(require.main===module){try{configure(process.argv[2],process.argv[3]);console.log("配置已写入 cloudbaserc.json 和 hosting/config.js");}catch(error){console.error(error.message);process.exit(1)}}
module.exports={validateEnvironmentId,validateApiBase,configure};
