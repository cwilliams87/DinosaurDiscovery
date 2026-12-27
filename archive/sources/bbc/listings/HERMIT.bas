10  REM HERMIT
20 *FX13,6
30 ONERRORCLS:IFERR=17THENPRINT'" Please wait.":CHAIN"SAVE" ELSEREPORT:PRINT" at line ";ERL:END
40 MODE1:VDU23,1,0;0;0;0;19,2,3,0;0,19,3,6,0;0:*FX4 1
50 T$="Talk to the hermit":R$="Return to the junction":*FX11 0
60 COLOUR2:COLOUR129:VDU28,0,6,39,0:CLS:PRINTTAB(5,2)"As you walk along the track,"''"     you meet a hermit.":VDU28,2,31,39,7
70 COLOUR3:COLOUR128:PRINT'''"  Do you want to"'''"     "T$", or"''"     "R$"."'''"  Which?  ";:PROCA:COLOUR3:COLOUR128:PRINT"  ";
80 REPEAT:REPEAT:*FX202,32,7
90 G%=INKEY(5):UNTILG%=82ORG%=84:IFG%=82 PRINTR$".";:ELSEPRINTT$".";
100 UNTILNOTFNDELETE(14)
110  IFG%=82 PROCLEAVE:ELSECOLOUR2:COLOUR129:VDU26,28,0,6,39,0:CLS:PRINTTAB(5,3)"You are talking to the hermit.":VDU28,2,31,39,7:COLOUR3:COLOUR128
120 CLS:PRINT''"The hermit says he used to know"''"an old explorer."''
130 PRINT"The explorer was badly hurt after"''"his boat was wrecked, crossing the"'
140 PRINT"dangerous Stegosaurus Straits."'''"The hermit thinks he knows how to"''"cross Stegosaurus Straits safely.":PROCMORE
150 PRINT''"He says that he isn't sure how to"''"cross safely, but he thinks you should"'"leave two hours after high tide."'
160 PRINT'"You need a sea chart too.  There"''"should be one in the Museum."''''"The explorer also left a sea chart"''"in his wrecked boat.":PROCMORE
170 PRINT''"The explorer built a laboratory on"''"an island, and he put a special"''"combination lock on the door."''''
180 PRINT"There are three letters in the"''"combination. The letters are written"''"on the explorer's tombstone, which"''"is deep in the desert.":PROCMORE
190 PRINT''"The tombstone is in the eastern part"''"of the desert, but it is small, and"''"you can't see it from far away."''"You need to be within about 3 km of"''"it before you can see it."''
200 PRINT"If you want to read what is written"''"on it, you have to walk right up"''"to the tombstone."'':PROCMORE
210 PRINT'''"Before he died, the explorer gave"''"the hermit the keys to a chest"''"in the wrecked boat."
220 PRINT'''"The sea chart for Stegosaurus Straits"''"was kept in the chest.":PROCMORE
230 IFJ%=0 PRINT'''"Unfortunately the hermit has not"''"got the keys any more.":GOTO370
240 PRINT''"The hermit will give you the keys,"''"but he wants an axe or some rope in"''"return, if you have either of these."'''
250 IF(T%AND(4+32))=0 PRINT"Unfortunately you do not have rope"''"or an axe.":GOTO370
260 PRINT"Do you want to give him"':IFT%AND4 PRINT"     Rope"'
270 IFT%AND32 PRINT"     Axe"'
280 PRINT"or   Nothing."''''"Which?  ";:PROCA:COLOUR128:COLOUR3:PRINT"  ";
290 REPEAT:REPEAT:*FX202,32,7
300 G%=INKEY(5):UNTILG%=78OR((G%=65)ANDT%AND32)OR((G%=82)ANDT%AND4)
310 IFG%=78PRINT"Nothing" ELSEIFG%=65 PRINT"Axe" ELSEIFG%=82 PRINT"Rope"
320 UNTILNOTFNDELETE(12)
330 IFG%=78 CLS:PRINT'''"The hermit keeps the keys."':GOTO370
340 IFG%=65 T%=(T%AND-33)OR8
350 IFG%=82 T%=(T%AND-5)OR8
360 CLS:PRINT'''"The hermit accepts your gift,"''"and he gives you the keys.":J%=0
370 PRINT'''"The hermit says he is tired, and"''"he asks you to leave."'''"  Press the SPACE BAR to continue.":*FX21 0
380 REPEATUNTILGET=32:PROCLEAVE
390 END
400  
410 DEFPROCA:COLOUR1:COLOUR131:VDU240,241:ENDPROC
420  
430 DEFFNDELETE(X%)
440 REPEATG=GET:UNTILG=13ORG=127
450 IFG=127 REPEATVDU127:UNTIL POS=X%
460 =(G=127)
470  
480 DEFPROCLEAVE:COLOUR2:COLOUR129:VDU28,0,6,39,0:CLS:VDU28,0,31,39,7
490 COLOUR3:COLOUR128:CLS:PRINTTAB(3,6)"You walk back to the junction."TAB(12,10)"Please wait.":CHAIN"WANDER"
500  
510 DEFPROCMORE
520 VDU28,0,31,39,27:COLOUR129:COLOUR2:CLS:PRINT'"  Do you want to go on listening?"''"  Yes or No.  Which?  ";:PROCA:COLOUR129:COLOUR2:PRINT"  ";
530 REPEAT:REPEAT:*FX202,32,7
540 G%=INKEY(5):UNTILG%=78ORG%=89:IFG%=78PRINT"No"ELSEPRINT"Yes"
550 UNTILNOTFNDELETE(26)
560 IFG%=78 PROCLEAVE
570 VDU28,0,31,39,7:COLOUR3:COLOUR128:CLS:VDU28,2,31,39,7:ENDPROC