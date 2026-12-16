
program QueueSederhana;
uses crt;
var
  antrian: array[1..5] of integer;
  depan, belakang, i: integer

begin
  clrscr;

  depan := 1;
  belakang := 0;

  
  for i := 1 to 3 do
  begin
    belakang := belakang + 1
    write('Masukkan data: ');
    readln(antrian[belakang]);
  end;

 
  writeln;
  writeln('Isi Antrian:');
  for i := depan to belakang do
    writeln(antrian[i]);

  writeln;
  writeln('Data yang keluar: ', antrian[depan]);
  depan := depan + 1;

  writeln('Antrian setelah penghapusan:');
  for i := depan to belakang do
    writeln(antrian[i]);

  readln;
end