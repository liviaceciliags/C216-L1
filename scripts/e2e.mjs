import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const env={...process.env,POSTGRES_DB:"app_e2e",POSTGRES_USER:"app",POSTGRES_PASSWORD:"e2e-only",POSTGRES_PORT:"5433",DATABASE_URL:"postgresql+psycopg://app:e2e-only@db:5432/app_e2e",API_PORT:"8001",FRONTEND_PORT:"5174",VITE_API_URL:"http://localhost:8001",CORS_ORIGINS:"http://localhost:5174",E2E_BASE_URL:"http://localhost:5174"};
env.PLAYWRIGHT_HTML_OUTPUT_DIR=fileURLToPath(new URL("../frontend/playwright-report",import.meta.url));
const compose=["compose","--project-directory",root,"-f",fileURLToPath(new URL("../compose.yaml",import.meta.url)),"-p","lab-e2e"];
function run(command,args){const p=spawnSync(command,args,{cwd:root,env,stdio:"inherit"});if(p.error)console.error(p.error.message);return p.status??1;}
let result=1;
try {
 result=run("docker",[...compose,"up","--build","-d","--wait","--wait-timeout","180"]);
 if(result===0) result=run(process.execPath,["frontend/node_modules/@playwright/test/cli.js","test","--config","frontend/playwright.config.js","--output","frontend/test-results"]);
 if(result!==0) run("docker",[...compose,"logs","--no-color"]);
} finally {
 const cleanup=run("docker",[...compose,"down","-v","--remove-orphans"]);
 if(cleanup!==0)result=cleanup;
}
process.exitCode=result;
