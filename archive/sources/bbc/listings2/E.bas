10  REM EXPLODE
20 *FX14,6
30 MODE1:VDU23,1,0;0;0;0;28,0,31,39,24
40 COLOUR129:COLOUR2:CLS
50 IFZ%=1PRINT'"  You collected crystals of two"''"  different colours.  They exploded!":GOTO90
60 IF(Z%AND4)=0PRINT'"  You did not put an egg into the"''"  incubator, so it exploded!":GOTO90
70 IF(Z%AND1)=0PRINT'"  The incubator exploded because you"''"  didn't put any crystals into it!":GOTO90
80 IF(Z%AND2)=0PRINT'"  The crystals you used were the wrong"''"  colour, so the incubator exploded!":GOTO90
90 PRINT'"  That is the end of your adventure!"
100 GCOL0,2:MOVE0,258:DRAW1280,258
110 VDU24,0;262;1279;1023;
120 FORX%=1TO160
130 GCOL0,RND(3)
140 SOUND&11,0,130+RND(85),10:SOUND&10,-3*O%,7,10
150 MOVE550+RND(100),550+RND(100)
160 MOVE550+RND(100),550+RND(100)
170 PLOT85,RND(1320)-20,160+RND(920)
180 VDU19,3*RND(2)-3,RND(8)-1,0,0,0
190 NEXT:VDU19,0,0,0,0,0,19,3,4,0,0,0
200 VDU28,12,18,27,8:COLOUR130:COLOUR1:CLS
210 GCOL0,1:MOVE380,412:PLOT1,516,0:PLOT1,0,356:PLOT1,-516,0:PLOT1,0,-356
220 PRINT'" See if you can"''" do better next"''" time you play"''"    DINOSAUR"''"   DISCOVERY.";:*FX21 0
230 GOTO230