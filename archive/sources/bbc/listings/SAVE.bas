0 REM SAVE"SAVE"
10 REM SAVE
20  REM Game holds 80 records, each 128 bytes = 32 4-byte integers.
30  REM The first is either 0 (record empty), or equals record-number (in which case next 26 integers are A%...Z%)
40  REM Q% holds current game-number.  If non-zero, re-save game in this record if it is still free
50  REM Q%=0 means game was a new one, so look for first empty record and use that.
60  REM If GAME is not found, or is full, it is re-created with 80 empty records.
70 Y%=0:*FX14 6
71 IFPAGE<>&1900THENPAGE=&1900:CHAIN"SAVE"
80 MODE4:VDU23,1,0;0;0;0;19,0,4,0;0,19,1,3,0;0:COLOUR129:CLS:COLOUR128:VDU28,1,30,38,1:CLS
90 HIMEM=&3000:VDU28,8,23,35,9:PRINT"The game is being saved,"''"for you to resume later."''"Please wait.";
100  ON ERROR IF ERR=214 THEN PRINTTAB(0,12)"Keep waiting!":FORI=1TO8000:NEXT:PRINTTAB(0,12)SPC(13):ELSE GOTO 370
110 IFU%=5THEN *RENAME OK INUSE
120 ON ERROR GOTO 370
130 *LOAD GAME
140 IF(Q%>0)AND?(&3000-128+128*Q%)=0 PROCSAVE(Q%):GOTO180
150 Q%=0:REPEAT:Q%=Q%+1:UNTIL?(&3000-128+128*Q%)=0ORQ%=80
160 IF?(&3000-128+128*Q%)=0 PROCSAVE(Q%):GOTO180
170 Y%=100:GOTO370:REM Full
180 VDU19,0,1,0;0:CLS:PRINT"The game number is ";Q%"."''''"WRITE THIS NUMBER DOWN!"
190  ON ERROR OFF
200 IFU%=5THEN *RENAME INUSE OK
220 PRINT''"When you have written it"''"down, press the SPACE BAR"''"and leave the computer.":*FX21,0
230 Q%=0:REPEATUNTILGET=32:MODE1
240 PAGE=&1400:*BASIC
260  
270 DEFPROCSAVE(Q%)
280 ?(&3000-128+128*Q%)=Q%
290 FORChr%=1TO26:!(&3000-128+128*Q%+4*Chr%)=!(&400+4*Chr%):NEXT:*SAVE GAME 3000 5800
300 ENDPROC
310  
320 DEFPROCMAKEFILE
330 FORX%=&3000TO&57FF STEP4:!X%=0:NEXT:Q%=0:*SAVE GAME 3000 5800
340  ENDPROC
350  
360  REM Error needing teacher.
370 X%=0:VDU26,28,2,29,38,2,19,1,12,0,0,0:CLS:PRINTTAB(7,8)"PLEASE FETCH AN ADULT."TAB(7,10)"There is a problem!"TAB(7,17)"Would the adult please"TAB(7,19)"press the SPACE BAR.":*FX9 3
380 SOUND&11,-15,200,255:*FX21 0
390 REPEATUNTILGET=32:SOUND&11,0,0,1:VDU19,1,3,0;0:CLS:PRINTTAB(9,2)"PROBLEM!"''
400 IFY%<>100GOTO430:ELSEPRINT"The game file on this disk is full."'
410 PRINT"You can either change disks, and"''"I will put a new game file on"''"the new disk, or I can wipe"''"this game file clean, which means"''"you will lose all saved games!"''"Do you want me to WIPE THIS FILE?"
420 IFNOT FNYN GOTO490:ELSEPRINT''"  Please wait.";:PROCMAKEFILE:GOTO460
430 IFERR<>214 GOTO500:ELSEX%=2:PRINT"There is no game file on this disk."''"I can either try to create a new"''"empty game file, or I can pause"''"while you find the disk that"''"has the game file on it."'
440 PRINT"Do you want me to try to create a"''"new game file on this disk?"
450 IFNOT FNYN GOTO490:ELSEPRINT'''"  Please wait.";:PROCMAKEFILE
460 ON ERROR RUN
470 IFU%=5THEN*RENAME INUSE OK
480 RUN
490 CLS:PRINT''''"Please remove the disk."''''"Insert another disk, preferably"''"one with a game file on it."''
500 IFERR=201 X%=1:PRINT"The disk is write-protected."''"Please remove the write-protect tag"''"or insert another disk."
510 IFERR=198ORERR=190 X%=1:PRINT"There is no room on left on this"''"disk.  Please remove it and insert"''"a disk which has some spare space."'
520 IFERR=195 X%=1:PRINT"The game file on this disk was "''"locked.  Please note that this file"''"should NOT be locked.  I have"''"unlocked it and another attempt"''"will now be made to save the game.":*A.GAME  RW/R
530 IFERR<>189GOTO550:ELSEPRINT"  MESSAGE FOR SYSTEM MANAGER."''"In network use, the user MUST"'"have the file GAME in his or her"'"own directory, and the file MUST"'"not be locked.  Its access should"'"be ""WR/"".  The reason is that"
540 PRINT"the user program does a *LOAD then"'"a *SAVE of the GAME file."'"Please fix this.  (Read the NET"'"notes in the written documentation)."''"To avoid losing THIS game,"'"hit BREAK, log on privileged, and"'"chain ""SAVE""."
550 REM
560 PRINT''"When you are ready to proceed,"''"press the SPACE BAR.";:*FX21 0
570 REPEATUNTILGET=32:GOTO460
590  
600 DEFFNYN:PRINT''"Yes or No.  Which? ";:COLOUR129:COLOUR0:VDU240,241:COLOUR1:COLOUR128:VDU32:*FX202 32 7
610 REPEATG%=GET:UNTILG%=89ORG%=78:IFG%=78PRINT"NO.";:ELSEPRINT"YES.";
620 REPEATH%=GET:UNTILH%=127ORH%=13:IFH%=127 REPEAT:VDU127:UNTILPOS=22:GOTO610
630 =(G%=89)