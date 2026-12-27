30 ONERRORCLS:IFERR=17 X%=18:GOTO2001:ELSEREPORT:PRINT" at line ";ERL:END
40 MODE1:VDU23,1,0;0;0;0;19,2,3,0;0,19,3,6,0;0:*FX4 1
50 T$="Talk to the hermit":R$="Return to the junction":*FX11 0
60 COLOUR2:COLOUR129:VDU28,0,6,39,0:CLS:PRINTTAB(5,2)"As you walk along the track,"''TAB(5)"you meet a hermit.":VDU28,2,31,39,7:*FX13 6
70 COLOUR3:COLOUR128:PRINT'''"  Do you want to"'''TAB(5)T$", or"''TAB(5)R$"."'''"  Which?  ";:PROCA:COLOUR3:COLOUR128:PRINT"  ";:REPEATREPEAT*FX202,32,7
90 G%=INKEY5:UNTILG%=82ORG%=84:IFG%=82PRINTR$;:ELSEPRINTT$;
100 VDU46:UNTILNOTFND(14):IFG%=82PROCL:ELSECOLOUR2:COLOUR129:VDU26,28,0,6,39,0:CLS:PRINTTAB(5,3)"You are talking to the hermit.":VDU28,2,31,39,7:COLOUR3:COLOUR128
110 CLS:PRINT''"The hermit says he used to know"''"an old explorer."'''"The explorer was hurt after his"''"boat was wrecked, crossing the"''"dangerous Stegosaurus Straits."'''"The hermit thinks he knows how to"'
120 PRINT"cross Stegosaurus Straits safely.":PROCM:PRINT''"He says that he isn't sure how to"''"cross safely, but he thinks you should"'"leave two hours after high tide."'''"You need a sea chart too.  There"'
130 PRINT"should be one in the Museum."''''"The explorer also left a sea chart"''"in his wrecked boat.":PROCM:PRINT''"The explorer built a laboratory on"''"an island, and he put a special"''"combination lock on the door."''''
140 PRINT"There are three letters in the"''"combination. The letters are written"''"on the explorer's tombstone, which"''"is deep in the desert.":PROCM
150 PRINT''"The tombstone is in the eastern part"''"of the desert, but it is small, and"''"you can't see it from far away."''"You need to be within about 3 km of"''"it before you can see it."''
160 PRINT"If you want to read what is written"''"on it, you have to walk right up"''"to the tombstone."'':PROCM
170 PRINT'''"Before he died, the explorer gave"''"the hermit the keys to a chest"''"in the wrecked boat."''''"The sea chart for Stegosaurus Straits"''"was kept in the chest.":PROCM
180 IFJ%=0PRINT'''"Unfortunately the hermit has not"''"got the keys any more.":GOTO280
190 PRINT''"The hermit will give you the keys,"''"but he wants an axe or some rope in"''"return, if you have either of these."'''
200 IF(T%AND(4+32))=0PRINT"Unfortunately you do not have rope"''"or an axe.":GOTO280
210 PRINT"Do you want to give him"':IFT%AND4PRINT"     Rope"'
220 IFT%AND32PRINT"     Axe"'
230 PRINT"or   Nothing."''''"Which?  ";:PROCA:COLOUR128:COLOUR3:PRINT"  ";:REPEATREPEAT*FX202,32,7
240 G%=INKEY5:UNTILG%=78OR((G%=65)ANDT%AND32)OR((G%=82)ANDT%AND4):IFG%=78PRINT"Nothing"ELSEIFG%=65PRINT"Axe"ELSEIFG%=82PRINT"Rope"
250 UNTILNOTFND(12):IFG%=78CLS:PRINT'''"The hermit keeps the keys."':GOTO280
260 IFG%=65T%=(T%AND-33)OR8:ELSEIFG%=82T%=(T%AND-5)OR8
270 CLS:PRINT'''"The hermit accepts your gift,"''"and he gives you the keys.":J%=0
280 PRINT'''"The hermit says he is tired, and"''"he asks you to leave."'''"  Press the SPACE BAR to continue.":*FX21 0
290 REPEATUNTILGET=32:PROCL
300 DEFPROCA:COLOUR1:COLOUR131:VDU240,241:ENDPROC
310 DEFFND(X%):REPEATG=GET:UNTILG=13ORG=127:IFG=127REPEATVDU127:UNTILPOS=X%
320 =(G=127)
330 DEFPROCL:COLOUR2:COLOUR129:VDU28,0,6,39,0:CLS:VDU28,0,31,39,7:COLOUR3:COLOUR128:CLS:PRINTTAB(3,6)"You walk back to the junction.":GOTO2000
350 DEFPROCM:VDU28,0,31,39,27:COLOUR129:COLOUR2:CLS:PRINT'"  Do you want to go on listening?"''"  Yes or No.  Which?  ";:PROCA:COLOUR129:COLOUR2:PRINT"  ";:REPEATREPEAT*FX202,32,7
370 G%=INKEY5:UNTILG%=78ORG%=89:IFG%=78PRINT"No"ELSEPRINT"Yes"
380 UNTILNOTFND(26):IFG%=78PROCL:ELSEVDU28,0,31,39,7:COLOUR3:COLOUR128:CLS:VDU28,2,31,39,7:ENDPROC
2000 X%=0:I=INKEY200
2001 *K.0|V|A|Q|@|M*L.L|MCALL&946|M
2002 *FX138,0,128