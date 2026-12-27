10870 IF L > 0 AND F(1) = 9 THEN  HOME : GOTO 11900
10880 IF L > 0 THEN  PRINT "Two eggs are too much to carry!": PRINT "You drop them, and they both break.":U(L) = 5:U(F(3) + 8) = 5: GOSUB 1700: GOSUB 10900: GOTO 10894
10890 U(F(3) + 8) = 1: IF F(3) < 4 THEN G = F(3) + 8
10894 GOSUB 9900: GOTO 10185
10900 RETURN