const fs = require('node:fs');
const path = require('node:path');
const checks = require('./checks.js');

const cfgPath = path.resolve(process.argv[2] || 'jobs.json');
const base = path.dirname(cfgPath);
const output = path.join(base, 'review-queue');
const names = ['noshow-desk','return-reason','jobclose','stock-chase','meter-round','hire-return'];

function run() {
  const config = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  fs.mkdirSync(output, {recursive:true});
  for (const job of config.jobs) {
    try {
      const index = names.indexOf(job.workflow);
      if (index < 0 || !/^[a-z0-9-]+$/.test(job.id)) throw Error('Invalid job ID or workflow');
      const source = path.resolve(base, job.input);
      const stat = fs.statSync(source);
      if (stat.size > 2_000_000) throw Error('Input exceeds 2 MB');
      const destination = path.join(output, job.id + '.json');
      const input = fs.readFileSync(source,'utf8');
      const rows = input.trim().split(/\n+/).filter(Boolean).map(line=>line.split('|').map(field=>field.trim()));
      const findings = checks[index](rows);
      const previous = fs.existsSync(destination) ? JSON.parse(fs.readFileSync(destination,'utf8')) : null;
      if (previous?.workflow === job.workflow && JSON.stringify(previous.findings) === JSON.stringify(findings)) continue;
      const report = {id:job.id, workflow:job.workflow, status:'needs_review', createdAt:new Date().toISOString(), findings};
      const temporary = destination + '.' + process.pid + '.tmp';
      fs.writeFileSync(temporary,JSON.stringify(report,null,2)+'\n');
      fs.renameSync(temporary,destination);
      console.log(job.id + ': ' + findings.length + ' finding(s)');
    } catch (error) {
      console.error(String(job.id) + ': ' + error.message);
      if (!process.argv.includes('--watch')) process.exitCode = 1;
    }
  }
}

function cycle() {
  try { run(); } catch (error) {
    console.error(error.message);
    if (!process.argv.includes('--watch')) process.exitCode = 1;
  }
}
cycle();
if (process.argv.includes('--watch')) setInterval(cycle,60000);
