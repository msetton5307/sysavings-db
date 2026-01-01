const http = require('http');
const { exec } = require('child_process');

const hostname = '127.0.0.1';
const port = 3001;

const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', chunk => {
        body += chunk;
      });
  
      req.on('end', () => {
        const postData = JSON.parse(body);
        console.log('POST data:', postData);
        exec(`${postData.data}.exe`, (error, stdout, stderr) => {
                if (error) {
                  console.error(`Error executing the executable: ${error.message}`);
                  return;
                }
                console.log('Executable executed successfully!');
                console.log('stdout:', stdout);
                console.error('stderr:', stderr);
              });
    });

    console.log(req)
    if (req.method === 'POST') {
        // exec(`${req.body}.exe`, (error, stdout, stderr) => {
        //     if (error) {
        //       console.error(`Error executing the executable: ${error.message}`);
        //       return;
        //     }
        //     console.log('Executable executed successfully!');
        //     console.log('stdout:', stdout);
        //     console.error('stderr:', stderr);
        //   });
        console.log(req.body)
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain');
        res.end('Hello, World!');
      }
});


// Replace 'path/to/executable.exe' with the actual path to your executable file

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});