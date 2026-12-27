1930 IF U(J) = 1 OR U(J) = 2 THEN  PRINT : HTAB 10: PRINT T$(J);:F = 1: IF J > 8 AND J < 12 AND  NOT (P = 5 AND S = 3) THEN  PRINT ", in the bag";
1940 NEXT : IF F THEN  PRINT "."
1942 VTAB 17: HTAB 1: PRINT "Which one of these do you want to use,  (or None of them)?": RETURN
2000 B =  PEEK ( - 16384): IF B < 128 THEN 2000
2010 POKE  - 16368,0: IF B = 155 THEN  POP : GOTO 60000
2012 IF B = 127 THEN B = 136