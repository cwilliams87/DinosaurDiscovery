11700 FOR J = 1 TO 6:F(J) = 0: NEXT :A =  RND ( - K% + P * 4): POKE 230,64:F = 1: FOR J = 1 TO 6: IF J = 4 THEN F = 0
11730 K =  INT ( RND (1) * 40) + 1: IF K = 11 OR K = 18 OR K = 22 OR K = 26 OR K = 28 OR K = 30 THEN 11730
11734 F(7) = ((K - ( INT ((K - 1) / 8) * 8)) - 1) * 35 + 19:F(8) =  INT ((K - 1) / 8) * 36 + 10
11736 FOR N = 1 TO 6: IF K = F(N) THEN N = 6: NEXT : GOTO 11730
11737 NEXT