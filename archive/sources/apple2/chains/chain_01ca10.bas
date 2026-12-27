1080 A$ =  LEFT$ (A$,GN%) + "1" +  RIGHT$ (A$,100 - GN%)
1082 VTAB 10: PRINT "Your game number is ";GN%;".": PRINT : PRINT "Please write it down for future use."
1090 GOSUB 320: PRINT Z$;"WRITE R,R";GN%
1130 PRINT K%,S%,S,P,X,Y,G: FOR J = 1 TO 14: PRINT U(J),P(J): NEXT : PRINT P(15),P(16)
1160 GOSUB 330:EP = 0: GOSUB 500: GOTO 70