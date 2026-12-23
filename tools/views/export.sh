set -eu
node model/reduce.cjs
export OMP_NUM_THREADS=2
export_tasks(){
 cd model/$1
 g++ -O2 -march=native -std=c++17 -fopenmp -w -o export export.cpp -l:libembree4.so.4
 shift;for f in "$@";do ./export 256 310 1 "$f" 1 >"../arm$f.mesh" 2>"../arm$f.log";done
}
export_tasks 0 0 1 2 3 4 5 6 7 8 &
export_tasks 1 9 10 &
export_tasks 2 11 14 &
export_tasks 3 12 13 &
wait
du -ch model/*.mesh|tail -1
