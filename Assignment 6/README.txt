SMART CAMPUS ROOM AVAILABILITY / ASSIGNMENT 06

Bassarbek Shynggyskhan, 24B030998, Tue (13:00-16:00)

React demo
Open SmartCampus_Assignment06_Demo.html in a browser. Use A101 and 09:00
as the current time when checking the common test cases. Start 10:30 plus
30 minutes is unavailable. Start 11:00 plus 30 minutes is available.

React source
From React/, use Node.js 24:
  npm ci
  npm run verify
  npm run dev -- --host 127.0.0.1

Low-code demo
Open the existing Appsmith project:
https://smart-campus-lab.appsmith.com/app/my-first-application/page1-6b0558e0998af5f9e41dffe7
To make a separate workspace copy, import Appsmith/SmartCampus.json.
Leave the room-blocked switch off for the common A101 cases. The switch
simulates a blocked A101. All room and booking data are fictional.

Verification
From the ZIP root, run node verify-common.mjs with Node.js 24. The script
checks the React rule code and exported Appsmith JavaScript action with the
same values. Use the demo interfaces for browser evidence. The report
contains direct links to the captured screenshots and the starting source.

Release scope
Classroom demonstration. Use the included offline HTML for review.
