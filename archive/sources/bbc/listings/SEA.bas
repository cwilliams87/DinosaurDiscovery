10  REM SEA
20 ONERRORCLS:IFERR=17THENPRINT'" Please wait.":CHAIN"SAVE" ELSEREPORT:PRINT" at line ";ERL:END
30 MODE1:VDU23,1,0;0;0;0;:*FX11 0
40 COLOUR2:PRINTTAB(6,2)"T H E   S E A   V O Y A G E":GCOL0,1:MOVE160,900:PLOT1,0,80:PLOT1,920,0:PLOT1,0,-80:PLOT1,-920,0:*FX13 6
50 GCOL0,3:MOVE0,878:FORX%=0TO1280STEP32:DRAWX%,852+26*COS(X%/41):NEXT:VDU28,1,31,39,7
60 PRINT'"You are on the beach."'''''"There is a boat on the beach that"''"you can use to sail to the island."'''':T$="Try to sail to the island":R$="Return to the wreck"
70 PRINT"Do you want to"''"    "T$","''"or  "R$"."'''"Which?  ";:PROCA
80 REPEAT:REPEAT:*FX202,32,7
90 G%=INKEY(5):UNTILG%=82ORG%=84:IFG%=82PRINTR$".";:ELSEPRINTT$".";
100 UNTILNOTFNDELETE(12):IFG%=82 CLS:PROCLEAVE
110 CLS:PRINT''"You need to decide what time"''"to start your journey.":IFT%>0PRINT'"How are you going to tell the time?"'
120 IFFNTOOLS(16)THENPROCTIME1 ELSEPROCTIME2
130 CLS:PROCTIDE:IF(T%AND128)GOTO160
140 PRINT''"As you do not have a sea chart for"''"Stegosaurus Straits, you cannot tell"''"where there are dangerous rocks hidden"''"just below the water, or where the"''"strong currents are."'''
150  PRINT"So your journey will be very difficult.":GOTO180
160 PRINT'"Fortunately you have a sea chart for"''"Stegosaurus Straits. It shows where"''"there are dangerous rocks just below"''"the surface, and where the strong"''"currents are."'':COLOUR3
170 PRINT"But the chart is no use except at about"'"high tide.";:COLOUR2:PRINT"  If you leave at the wrong"''"time, you won't know where the"''"dangers are, even with the chart."
180 PRINT''''"Press the SPACE BAR to continue.":*FX21,0
190 REPEATUNTILGET=32:VDU26:CLS:COLOUR3:PRINT'''"Use the grey arrow keys to move your"''"boat to the island, avoiding the rocks."'':COLOUR2:PRINT"There are a lot of currents; you will"''"probably get caught in some."''
200 PRINT"Your boat looks like this:"SPC(8);:COLOUR3:PRINTCHR$245CHR$246:COLOUR2:PRINT'"Visible rocks are shown like this: ";:COLOUR3:PRINTCHR$250:COLOUR2
210 IF(T%AND128)PRINT''"If the tide is high, your chart shows"''"   dangerous submerged rocks:";:COLOUR3:PRINTTAB(35)CHR$251':COLOUR2:PRINT"   and currents:";:COLOUR3:PRINTTAB(35)CHR$252:COLOUR2
220 IF(T%AND128)PRINT''"But your chart is useless if the"''"tide is not high."
230 IF(T%AND128)<>128COLOUR3:PRINT'''"Without a sea chart, you can't tell "''"where the currents are, nor where"''"there are dangerous rocks just below"''"the water.":COLOUR2
240 PRINT''"Press the SPACE BAR to continue.";:*FX21,0
250 REPEATUNTILGET=32:CLS:PRINTTAB(12,12)"Please wait.":CHAIN"SEA2"
260  
270 DEFFNTOOLS(W%):IFT%=0THEN=0:ELSEPRINT"You are carrying:"'
280 Z%=1:RESTORE350:FORI=1TO14:READA$:IF(T%ANDZ%)PRINTTAB(9)A$
290 Z%=2*Z%:NEXT:PRINT'"Which one of these do you want to use,"'"  or     None of them ?"':PRINTTAB(5);:PROCA
300 REPEATX%=0:*FX202,32,7
310 G=INKEY(5):IFG=78 A$="None":UNTIL1:GOTO340
320 RESTORE:Z%=1:FORY%=1TO14:READA$:IFG=ASC(A$)AND(Z%ANDT%) Y%=16:X%=Z%
330 Z%=2*Z%:NEXT:UNTILY%=17:PRINTA$" ";:IFFNDELETE(9) GOTO300
340 =(X%=W%)
350 DATACompass,Torch,Rope,Keys,Watch,Axe,Bag,Sea chart,Yellow crystals in bag,Green crystals in bag,Violet crystals in bag,Egg (yellow),Egg (green),Egg (violet)
360  
370 DEFPROCA:COLOUR1:COLOUR130:VDU240,241:COLOUR128:COLOUR2:VDU32,32:ENDPROC
380  
390 DEFFNDELETE(X%)
400 REPEATG=GET:UNTILG=13ORG=127
410 IFG=127 REPEATVDU127:UNTILPOS=X%
420 =(G=127)
430  
440 DEFPROCLEAVE:CLS:PRINTTAB(5,7)"You leave the rowing boat,"''"     and walk back to the wreck."''''TAB(12)"Please wait.":CHAIN"WANDER"
450  
460 DEFPROCTIME2:IFT%>0 CLS:PRINT'"That won't help you tell the time."
470 PRINT''"You will have to do the best you"''"can without a watch."''''"Do you want to leave in the"'
480 E$="Early morning":M$="Morning":A$="Afternoon":L$="Late afternoon"
490 PRINT"    "E$''"    "M$''"    "A$''"or  "L$'''"Which?  ";:PROCA
500 REPEAT:REPEAT:*FX202,32,7
510 G%=INKEY(5):UNTILG%=65ORG%=69ORG%=76ORG%=77
520 IFG%=65PRINTA$".";:B%=14:ELSEIFG%=69PRINTE$".";:B%=8
530 IFG%=76PRINTL$".";:B%=17:ELSEIFG%=77PRINTM$".";:B%=11
540 UNTILNOTFNDELETE(12):B%=B%*60:ENDPROC
550  
560 DEFPROCTIME1:B%=13*60
570 CLS:PRINT"With your watch, you can tell the time"''"exactly.  Use the grey arrow keys to"''"choose the time when you want to"''"start, and press the SPACE BAR when"''"you have finished.":*FX11,40
580 PRINT'''TAB(5)"Altering        Altering"TAB(6)"HOURS          MINUTES":*FX12,25
590 GCOL0,1:MOVE172,332:PLOT1,800,0:PLOT1,0,96:PLOT1,-800,0:PLOT1,0,-144:PLOT1,800,0:PLOT1,0,48:*FX4 1
600 PRINTTAB(2,20)"Starting time is";:GCOL0,3:MOVE38,92:PLOT1,1092,0:PLOT0,0,-12:PLOT1,-1092,0
610 PROCFLIP(1):PROCTIME:*FX21,0
620 REPEATG%=GET:IFG%=136 PROCFLIP(1)ELSEIFG%=137 PROCFLIP(0)
630 IFG%=139 B%=B%+W%:PROCTIME
640 IFG%=138 B%=B%-W%:PROCTIME
650 UNTILG%=32:*FX11 0
660 IFB%<5*60ORB%>19*60THENPRINTTAB(0,0)SPC(240)SPC(120)TAB(0,1)"It's too dark then!  Choose again."''"Press the SPACE BAR to continue.";:REPEATUNTILGET=32:GOTO570
670 ENDPROC
680  
690 DEFPROCTIME
700 IFB%<0 B%=B%+24*60 ELSEIFB%>=24*60 B%=B%-24*60
710 A$=" a.m.":IFB%>=12*60 A$=" p.m."
720 IFB%=0 A$=" midnight" ELSEIFB%=12*60 A$=" noon"
730 X%=B%DIV60:IFX%>=12 X%=X%-12
740 IFX%=0 X%=12
750 Y%=B%MOD60:A$=RIGHT$("  "+STR$(X%),2)+":"+RIGHT$("00"+STR$(Y%),2)+A$
760 PRINTTAB(19,20)A$SPC(9):ENDPROC
770  
780 DEFPROCFLIP(X%):COLOUR0:PRINTTAB(8,15)"^"TAB(24,15)"^":COLOUR3:IFX%=0:PRINTTAB(24,15)"^":W%=1
790 IFX%=1:PRINTTAB(8,15)"^":W%=60
800 COLOUR2:ENDPROC
810  
820 DEFPROCTIDE:X%=RND(-R%):X%=RND(28):B%=B%+24*60*(X%-1)
830 FORY%=2TO9:Z%=RND(2):NEXT:Z%=RND(2):REM 1=1 or 2=1/2 hours before high tide
840 G=(3.678-12.423)*60:REPEATG=G+745.38:UNTILG>=B%:Y%=INT(G)-B%:REM Minutes before high tide
850 IFZ%=1 Y%=Y%-60 ELSEY%=Y%-30:REM Minutes before required time, (-60 to 716)
860 IFY%<-6ORY%>640 E%=4:IF(T%AND128) E%=2
870 IFY%>-7ANDY%<7 E%=3:IF(T%AND128) E%=1
880 IFY%>6ANDY%<213 E%=8
890 IFY%>212ANDY%<413 E%=32
900 IFY%>412ANDY%<641 E%=16
910 ENDPROC