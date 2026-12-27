3960 GOTO 100
9900 HOME : VTAB 21: PRINT "Use the arrow or I,J,K,M keys to move.":F = 0: VTAB 23: PRINT "You have ";
9911 FOR J = 9 TO 11: IF U(J) = 1 THEN  PRINT  CHR$ ( ASC ( LEFT$ (T$(J),1)) + 32); MID$ (T$(J),2,20);" ";:F = 1
9912 NEXT : FOR J = 12 TO 14: IF U(J) <  > 1 THEN 9924
9914 IF F THEN  PRINT "and ";
9915 PRINT "a";: IF J = 12 THEN  PRINT "n orange ";