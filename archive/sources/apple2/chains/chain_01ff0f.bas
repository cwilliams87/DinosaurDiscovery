7400 PRINT X$;"| 15 | 3.05 | 3.31 || 31 | 4.12 | 4.38 |";: IF X$ <  > "" THEN  PRINT
7410 PRINT X$;"| 16 | 3.56 | 4.22 ||    |      |      |";: IF X$ <  > "" THEN  PRINT
7420 PRINT X$;"|____|______|______||____|______|______|"
7426 IF X$ = "" THEN  GOSUB 8900: GOTO 10
7430 PRINT : PRINT : PRINT
7431 IF  PEEK ( - 16384) = 155 THEN  POKE  - 16368,0: GOTO 7495