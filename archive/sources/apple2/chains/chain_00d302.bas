2330 GOTO 2310
2350 PRINT  CHR$ (8);"N";: IF  MID$ (AA$,J + 1,1) = "2" THEN  PRINT  CHR$ (8);"C";
2360 J = J + 1: IF J = JJ + 1 THEN J = 1
2370 IF  MID$ (AA$,J + 1,1) = "2" OR  MID$ (AA$,J + 1,1) = "3" THEN 2200
2380 GOTO 2360
2400 J = J + 1: IF J = JJ + 1 THEN J = 1
2410 GOTO 2200
2600 VTAB 21: HTAB 1: CALL  - 958
2610 PRINT "Please wait : preparing information now."
2620 FOR J = 1 TO JJ