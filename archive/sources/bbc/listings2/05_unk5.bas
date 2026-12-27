40 MODE1:VDU23,1,0;0;0;0;:*FX13,6
45 ONERRORCLS:IFERR=17 X%=18:GOTO2001:ELSEREPORT:PRINT" at line ";ERL:END
50 VDU28,0,8,39,0:COLOUR129:COLOUR2:CLS:PRINTTAB(1,2)"Inside the wreck is"''" an old sea chest."
60 IFK%PRINT'" It is locked.":PROCC(0):ELSEPRINT'" It is open, and empty.":PROCC(1)
70 VDU28,0,31,39,9:COLOUR128:COLOUR3
80 IFK%=0PRINTTAB(5,5)"There is nothing useful here.":PROCB
90 COLOUR2:PRINT'''" The sea chest is made of strong wood."''" It has a rusty lock on it."'''':T$="Try to open the chest":L$="Leave the wreck"
110 PRINT" Do you want to"''TAB(5)T$","''" or  ";L$"."'''" Which?  ";:PROCA
120 REPEATREPEAT*FX202,32,7
130 G%=INKEY5:UNTILG%=76ORG%=84:IFG%=76PRINTL$".";:ELSEPRINTT$".";
140 UNTILNOTFNA(12)
150 IFG%=76CLS:PROCB
160 IFT%=0CLS:PRINTTAB(1,4)"You have no means of opening the chest."''"     You need some keys, or an axe.":PROCB
170 IFFNB=FALSECLS:PRINTTAB(1,3)"That did not help to open the chest."''':T$="Try again to open the chest":GOTO110
180 CLS:VDU28,0,8,39,0:COLOUR129:COLOUR2:CLS:VDU19,1,4,0,0,0:PRINTTAB(1,3)"The chest opens.":PROCC(1):VDU28,0,31,39,9:COLOUR128
190 IFX%=8PRINT'''" The key fits the lock, and you"'ELSEPRINT'''" You force the lock open with"''" the axe, and";
200 PRINT" open the chest."''''" Inside the chest is a sea chart."''" It shows Stegosaurus Straits."''
210 PRINT'" Do you want to take the chart?"'''" Yes or No.  Which?  ";:PROCA
220 REPEATREPEATG%=GET:UNTILG%=78ORG%=89:IFG%=78PRINT"No"ELSEPRINT"Yes"
230 UNTILNOTFNA(24)
240 CLS:K%=0
250 IFG%=89COLOUR2:PRINTTAB(8,4)"You take the sea chart.":T%=T%OR128
260 IFG%=78COLOUR3:PRINTTAB(6,4)"As you leave, the wind sweeps"''TAB(6)"through the wreck, and blows"''TAB(6)"the chart out of the door,"''TAB(6)"and out to sea.":COLOUR2
270 PROCB
300 DEFFNB:CLS:PRINT''"You are carrying..."'
320 Z%=1:RESTORE390:FORI=1TO14:READA$:IF(T%ANDZ%)PRINTTAB(9)A$
330 Z%=2*Z%:NEXT:PRINT''"Which one of these do you want to use,"'"(or None of them)?"':PRINTTAB(6);:PROCA
340 REPEATX%=0:G=GET:IFG=78 A$="None":UNTIL1:GOTO370
350 RESTORE:Z%=1:FORY%=1TO14:READA$:IFG=ASCA$AND(Z%ANDT%)Y%=16:X%=Z%
360 Z%=2*Z%:NEXT:UNTILY%=17
370 PRINTA$;" ";:IFFNA(9)GOTO340
380 =(X%=8ORX%=32)
390 DATACompass,Torch,Rope,Keys,Watch,Axe,Bag,Sea chart,Yellow crystals in bag,Green crystals in bag,Violet crystals in bag,Egg (yellow),Egg (green),Egg (violet)
420 DEFPROCB:COLOUR2:PRINTTAB(10,13)"You leave the wreck."TAB(4,17)"Press the SPACE BAR to continue.":*FX21,0
430 REPEATUNTILGET=32:X%=0:GOTO2001
460 DEFPROCA:COLOUR1:COLOUR131:VDU240,241:COLOUR2:COLOUR128:VDU32:ENDPROC
480 DEFPROCC(Z%):MOVE760,760
490 GCOL0,3:PLOT1,360,0:PLOT1,80,40:PLOT1,0,120:PLOT1,-80,-40:PLOT1,-360,0:PLOT1,0,-120:PLOT0,360,0:PLOT1,0,120
500 IFZ%=0PLOT1,0,40:PLOT1,80,40:PLOT1,0,-40:PLOT0,0,40:PLOT1,-360,0:PLOT1,-80,-40:PLOT1,0,-40:PLOT0,0,40:PLOT1,360,0
510 IFZ%=1PLOT0,-360,0:PLOT1,80,40:PLOT1,360,0:PLOT1,-80,40:PLOT1,-360,0:PLOT1,80,-40:PLOT0,-80,40:PLOT1,16,32:PLOT1,360,0:PLOT1,-16,-32:PLOT0,16,32:PLOT1,80,-40:PLOT1,-16,-32
520 MOVE940,880:PLOT0,-52,20*(1-Z%):PLOT0,0,-48-20*(1-Z%):PLOT81,104,48+20*(1-Z%):PLOT81,0,-48-20*(1-Z%)
530 IFZ%=1MOVE940,960:PLOT0,-52,0:PLOT0,104,0:PLOT81,-104+8,16:PLOT81,104,0
540 GCOL0,0:MOVE940,880:PLOT0,0,-12:PLOT1,0,-20:PLOT0,-4,0:PLOT1,0,20:PLOT0,-4,0:PLOT1,0,-4:PLOT0,12,0:PLOT1,0,4:ENDPROC
570 DEFFNA(X%)
580 REPEATY%=GET:UNTILY%=13ORY%=127:IFY%=127REPEATVDU127:UNTILPOS=X%
600 =(Y%=127)
2001 *K.0|V|A|Q|@|M*L.L|MCALL&946|M
2002 *FX138,0,128