export const scenes = {
  baobab: {
    author: 'Gavinevans',
    license: 'by-sa/3.0',
    file: 'Avenue_of_the_Baobabs_at_Sunset.jpg',
    heading: 'ถนนสายเบาบับยามเย็น',
    caption: 'แสงสุดท้ายลอดผ่านช่องไหนระหว่างลำต้น?',
  },
  sifaka: {
    author: 'Olivier Lejade',
    license: 'by-sa/2.0',
    file: 'Propithecus_coquereli_02.jpg',
    heading: 'ใครเห็นใครก่อน?',
    caption: 'ลองมองตามกิ่งไม้จนเจอหน้าลีเมอร์',
  },
  chameleon: {
    author: 'Charles J. Sharp',
    license: 'by-sa/4.0',
    file: 'Panther_chameleon_%28Furcifer_pardalis%29_male_Nosy_Be.jpg',
    heading: 'เจอแล้วหนึ่งตัว',
    caption: 'มองเห็นนิ้วที่กำกิ่งไม้อยู่ไหม?',
  },
  tail: {
    author: 'Charles J. Sharp',
    license: 'by-sa/4.0',
    file: 'Ring-tailed_lemur_%28Lemur_catta%29.jpg',
    heading: 'หางใครชี้ฟ้า?',
    caption: 'ลองนับปล้องบนหางของลีเมอร์หางแหวน',
  },
  mafate: {
    author: 'Yves Picq',
    license: 'by-sa/3.0',
    file: 'La_r%C3%A9union_0700a.jpg',
    heading: 'ข้ามมาเกาะเรอูนียง',
    caption: 'ยืนตรงไหนถึงจะเห็นหุบเขามาฟาตทั้งผืน?',
  },
  plain: {
    author: 'Ekrem Canli',
    license: 'by-sa/3.0',
    file: 'Plaine_des_Sables_2015.jpg',
    heading: 'เหมือนหลุดไปอีกดาว',
    caption: 'มองตามถนนที่ตัดผ่านลานหินภูเขาไฟ',
  },
  towers: {
    author: 'RobertTarantino',
    license: 'by-sa/4.0',
    file: 'Mirador_Base_de_Las_Torres.jpg',
    heading: 'หอคอยกลางภูเขา',
    caption: 'ลองไล่สายตาจากผิวน้ำขึ้นไปถึงยอดหิน',
  },
  glacier: {
    author: 'Fernando',
    license: 'by-sa/4.0',
    file: 'Perito_Moreno_Glacier_2023.jpg',
    heading: 'กำแพงน้ำแข็ง',
    caption: 'เส้นสีน้ำเงินบนผนังน้ำแข็งลึกแค่ไหน?',
  },
  peaks: {
    author: 'Karen Chan 16',
    license: 'by/2.0',
    file: 'Torres_del_Paine%2C_Chile_by_Karen_Chan_16.jpg',
    heading: 'ยอดไหนสูงสุด?',
    caption: 'จากมุมนี้เห็นยอดหินโผล่พ้นเมฆกี่ยอด?',
  },
  arch: {
    author: 'Martin St-Amant (S23678)',
    license: 'by-sa/3.0',
    file: '153_-_Glacier_Perito_Moreno_-_Grotte_glaciaire_-_Janvier_2010.jpg',
    heading: 'ลองมองตรงฐาน',
    caption: 'เห็นช่องโค้งใต้ผนังน้ำแข็งไหม?',
  },
  ridge: {
    author: 'Ajay Suresh',
    license: 'by/2.0',
    file: 'Patagonia-62_%2826027075260%29.jpg',
    heading: 'สีฟ้าทอดยาว',
    caption: 'ถ้ามองข้ามผืนน้ำไปจะเห็นภูเขาซ้อนกันกี่ชั้น?',
  },
  view: {
    author: 'Stch2022',
    license: 'by-sa/4.0',
    file: 'Looking_out_from_the_observation_deck_of_the_Perito_Moreno_Glacier_in_Los_Glaciers_National_Park_in_Southern_Argentine_Patagonia.jpg',
    heading: 'ถอยออกมาอีกนิด',
    caption: 'ธารน้ำแข็งที่เห็นเต็มตาอยู่ตรงไหนของหุบเขา?',
  },
  horses: {
    author: 'AndrewDeAngelo',
    license: 'by-sa/4.0',
    file: 'TDPHorses.jpg',
    heading: 'ทุ่งหญ้าใต้เงาเขา',
    caption: 'ลองมองลงมาที่ม้าในทุ่งด้านล่าง',
  },
} as const
export type Scene = keyof typeof scenes

export type Album = {
  place: string
  location: string
  label: string
  hook: [string, string]
  shots: Scene[]
}
export const islands: Album = {
  place: 'Madagascar',
  location: 'Avenue of the Baobabs',
  label: 'ถนนสายเบาบับ · มาดากัสการ์',
  hook: ['ใครเอาต้นไม้', 'มาปลูกกลับหัว?'],
  shots: ['baobab', 'sifaka', 'chameleon', 'tail', 'mafate', 'plain'],
}
export const mountains: Album[] = [
  {
    place: 'Patagonia',
    location: 'Base Las Torres',
    label: 'ชิลี · เส้นทางสายเดินเขา',
    hook: ['อีกไกลไหม?', 'ขอนั่งมองตรงนี้ก่อน'],
    shots: ['towers', 'peaks', 'glacier', 'ridge', 'arch', 'horses', 'view'],
  },
  {
    place: 'Patagonia',
    location: 'Perito Moreno',
    label: 'อาร์เจนตินา · ธารน้ำแข็ง',
    hook: ['ถ้าเดินบนสีฟ้าได้', 'จะรู้สึกยังไง?'],
    shots: ['glacier', 'arch', 'view', 'towers', 'horses', 'ridge', 'peaks'],
  },
]
export const reel: Scene[] = ['baobab', 'sifaka', 'chameleon', 'mafate', 'plain']
export const secondsPerFrame = 3
export const duration = reel.length * secondsPerFrame
export const sceneAt = (seconds: number) => Math.min(reel.length - 1, Math.floor(seconds / secondsPerFrame))
