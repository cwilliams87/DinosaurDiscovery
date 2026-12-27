10 REM MUSEUM
20 *FX13,6
30 ONERRORCLS:IFERR=17THENPRINT'" Please wait.":CHAIN"SAVE" ELSEREPORT:PRINT" at line ";ERL:END
40 *FX11 0
50 *FX4 1
60 MODE1:VDU23,1,0;0;0;0;:Point%=8
70 X%=RND(-R%):X%=RND(2):T=18+RND(20):C$=FNB(RND(3)):E$=FNB(RND(3)):G=RND(26):G=RND(26):G=RND(26):G=RND(3):G=RND(16):IFRND(2)=1 H$="one hour"ELSEH$="half an hour"
80 VDU26,20,19,2,7,0;0,19,3,3,0;0:COLOUR128:COLOUR3:CLS:PROCMUSEUM
90 VDU28,1,31,39,15:COLOUR128:COLOUR2:CLS
100 PRINT'"In the museum there is a library."''"The librarian shows you a catalogue"''"of useful books."'''"Use the grey arrow keys to choose"''"a book to read, or to leave the museum."'''"Press RETURN when you have chosen.":*FX21 0
110 PROCPOINT:REPEATG=GET:IFG=139ANDPoint%>1 Point%=Point%-1:PROCPOINT
120 IFG=138ANDPoint%<9 Point%=Point%+1:PROCPOINT
130 UNTILG=13:IFPoint%=9 CLS:PRINTTAB(12,6)"Please wait.":CHAIN"WANDER"
140 VDU26:COLOUR128:CLS:COLOUR3:GCOL0,3:MOVE0,90:DRAW1276,90:DRAW1276,1012:DRAW0,1012:DRAW0,90:VDU28,2,28,37,2:ONPoint% GOTO180,270,230,290,310,210,250,150
150 VDU26,12:A%=-1:VDU19,0,3,0;0,19,1,1,0;0,19,2,4,0;0,19,3,1,0;0:PRINTTAB(12,30)"Please wait.":*LOAD MAP1
160 COLOUR129:COLOUR0:VDU28,0,31,39,25:CLS:PRINTTAB(9,1)"Here is a complete map"''TAB(11)"of the local area."''"    Press the SPACE BAR to continue.":*FX21 0
170 REPEATUNTILGET=32:GOTO80
180 PRINT"   Notes on STEGOSAURUS STRAITS."'''"1.  This narrow body of water is"''"very dangerous.  There are many"''"razor-sharp rocks, some visible,"''"but some just below the surface."''
190 PRINT"2.  The only safe time to cross is"''H$" before high tide."'''"3.  To cross safely, a sea chart of"''"Stegosaurus Straits is essential."''
200 COLOUR2:PRINT"Note  -  the chart of Stegosaurus"'"Straits has been torn from this"'"book and is lost."'TAB(16)"B. Jones, Librarian.";:PROCSPACE:GOTO80
210 PRINT''"Long ago, many dinosaurs lived in"''"this area.  It is believed that"''"they laid their eggs in caves."'''
220 PRINT"Some eggs may still exist in the"''"deepest caves."''''"The latest studies suggest that, if"''"an egg could be found, it might be"''"possible to hatch it."'':PROCSPACE:GOTO80
230 PRINT'"Eggs of different animals hatch at"''"different temperatures.  The table"''"below lists information needed to"''"incubate eggs."''
240 PRINT'''"  Type of      Colour    Temperature  animal       of egg    (degrees C)"'''"Platypus       White"TAB(27);38''"Brontosaurus   "E$TAB(27);T''"Skylark        Grey"TAB(27)40:PROCSPACE:GOTO80
250 PRINT"Certain crystals can be used to"''"help to hatch eggs, but the correct"''"colour of crystal must be used."''''"WARNING!  Never mix crystals"''TAB(4)"together.  When crystals of"''TAB(4)"different colours are placed"'
260 PRINTTAB(4)"together, they explode."''''"Crystals lose their powers when"''"they are exposed to sunlight."''"To keep their powers, they must be"''"wrapped up.":PROCSPACE:GOTO80
270 PRINT''"The hatching of ancient eggs needs"''"a special machine to check on the"''"temperature and conditions for "''"hatching the young."''''
280 PRINT"Brontosaurus eggs need to be kept"''"at ";T" degrees Celsius."'''''"They also need "CHR$(ASC(C$)+32)+MID$(C$,2)" crystals"''"to ensure successful incubation.":PROCSPACE:GOTO80
290 PRINT'"Geologists think that there are"''"several deposits of crystals in"''"the local area."''''"Several old mines have been found"''"nearby:"
300 PRINT''TAB(7)"Klondike No.1"''TAB(7)"Last Chance Mine"''TAB(7)"Arcanjada"''''"The Arcanjada mine contains several"''"types of coloured crystals.":PROCSPACE:GOTO80
310 PRINT'"One famous explorer's boat was"''"found wrecked on the south-east"''"coast after a storm.  Since he"''"was never seen again, it is"''"presumed he was lost overboard."'''
320 PRINT"It is rumoured that he had found"''"some dinosaur eggs while he was"''"exploring an old mine.  Some say"''"that he had built a laboratory on"''"an island, where he was trying to"''"hatch the eggs.":PROCSPACE:GOTO80
330  
340 DEFPROCMUSEUM:RESTORE
350 GCOL0,1:MOVE1280,988:MOVE604,988:PLOT85,1280,616:PLOT85,604,616
360 GCOL0,3:FORI=8TO1STEP-1:MOVE1280,1032-44*I:DRAW592+12*I,1032-44*I:DRAW592+12*I,616:NEXT
370 VDU5:GCOL0,3:GCOL0,129:FORI=1TO8
380 MOVE612+12*I,1024-44*I:READA$:PRINTA$:NEXT
390 VDU4:GCOL0,3:MOVE0,616:DRAW1280,616:MOVE0,564:DRAW1280,564
400 MOVE132,616:MOVE132,1000:PLOT85,376,616:PLOT85,376,1000
410 COLOUR130:COLOUR1:PRINTTAB(5,4)SPC6TAB(5,5)" JULY "TAB(5,6)SPC(6)TAB(5,7)SPC(6)TAB(7,7);0*RND(-R%)+RND(28);TAB(5,8)SPC(6)
420 COLOUR1:COLOUR131:PRINTTAB(5,2)"MUSEUM"
430 COLOUR3:COLOUR128:PRINTTAB(20,13)"Point here to leave."
440 ENDPROC
450  
460 DATASea Charts,Incubators,Hatching Eggs,Geology,Explorers,Dinosaurs,Crystallography,Atlas
470  
480 DEFPROCA:COLOUR1:COLOUR131:VDU240,241:COLOUR128:COLOUR3:PRINT" ";:ENDPROC
490 DEFFNDELETE:REPEATG=GET:UNTILG=13ORG=127
500 IFG=127 PRINTCHR$13SPC(32);CHR$13;
510 =(G=127)
520  
530 DEFPROCSPACE:COLOUR2:COLOUR129:VDU26:GCOL0,1:MOVE0,0:MOVE1276,0:PLOT85,0,86:PLOT85,1276,86:PRINTTAB(4,30)"Press the SPACE BAR to continue.";:*FX21,0
540 REPEATUNTILGET=32:ENDPROC
550  
560 DEFFNB(X%):IFX%=1 ="Yellow"ELSEIFX%=2 ="Green"
570 ="Violet"
580  
590 DEFPROCPOINT:VDU5:FORI=Point%-1TOPoint%+1:IFI=0ORI=10GOTO600:ELSEGCOL0,0:MOVE532,1024-44*I+24*(I=9):IFI=Point% GCOL0,2:VDU240,241:GCOL0,0:ELSEVDU255,255
600 NEXT:VDU4,23,1,0;0;0;0;:ENDPROC