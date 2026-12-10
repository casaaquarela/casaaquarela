/* eslint-disable no-restricted-globals */
import { useState, useEffect, useRef, useCallback } from "react";
import { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, setDoc, getDoc, getDocs, addDoc, collection, onSnapshot, deleteDoc, writeBatch, query, where } from "firebase/firestore";
import { auth, db } from "./firebase";

const C = {
  bg:"#F7F4EE",white:"#FFFFFF",surface:"#FFFFFF",surfaceAlt:"#F0EBE0",border:"#DDD5C0",
  accent:"#4A7C4E",accentLight:"#EEF5EE",text:"#2C3E2D",textMid:"#4A5C4B",muted:"#8A9E8B",
  danger:"#C0392B",dangerLight:"#FDECEA",success:"#4A7C4E",successLight:"#EEF5EE",
  warning:"#C07A00",warningLight:"#FFF8E1",fixo:"#6B8FAF",fixoLight:"#EAF2FA",
  mostarda:"#E8A830",mostardaLight:"#FEF6E0",
};

const DIAS_SEMANA=["dom","seg","ter","qua","qui","sex","sab"];
const DIAS_LABEL={dom:"Dom",seg:"Seg",ter:"Ter",qua:"Qua",qui:"Qui",sex:"Sex",sab:"Sáb"};
const MONTH_FULL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const MONTH_SHORT=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];


const LOGO_VERDE = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAC0ALQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKZNLHDGXmdUQYBZjgUTSxwxNLK4SNRksTwKV1sAskiRRs8jBUUZJJwAKp6fqtnqDultLudeoIIJHqM9q43xBrb6lIY4spaqeF7t7n/CsqCaSCZZYXKSKchh2rCVez02MXV10PVaKx/D+tR6lH5cmEulHzL2b3FbFbxkpK6NU01dBRRRTGFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRWbr97Pp9j9ot0jfawDB/Q+n41FWoqUHOWyHGLk7IyPHc7LBawD7rsWb3x0/nXOXmqXV5awW8z/uogBgfxEdz6mnaxqs+qyI0wVFQYVF6DPU1QFeBCpOri5VoP3Gv6/E2xDjGh7N/EmFFWbe3FxBMUY+fEN+z+8o649x1+lR3UDW1w8LkFkwDj6Zr0LdTzLDYpHhkWSJijqchh1Bru/D2uJqKCGbCXajkdn9x/hXDpbTSCPy0LGTO0Drx1P096jVmikDIxV0OQynofY1cajp6vYuDaeh6vRWD4d11b9RBckLdAcHoJPce/tW9XbCamuaOx0JhRRRVDCiiigAooooAKKKKACiiigAooooAKKKKACuC8XXslxqkkBYiKDCqvbOOT+td7Xm/iL/kN3n+/wD0FYYh+6ZVXoVUti9m9xGd3lsBIvdQejfTtRLbmO1gnByspYfQg9PywaSzupLSbzISM4wQRkMO4I7itmCTT9QsGtFP2KdpPMQOcx7sYIB7A+9cVGVKV402rroKcJ7z69zN0Viur2eO8qg/Q8H+dXLuyNxqd/cTv5NpHMwaQjqc/dUdzUEVpPp2r2i3UZQiVSD1DDI5BqbxTcSSatNCxxFEcIg6DIyT9TmtlpHUz2WpXv8AUWnRYLdPItEXaqDqw/2j3/lWdU1tF5zOM4Cxs5/AZp8llPFCJZk8tSMqHOC30HWvOx2Hq4nljF6dTrwleFHmnJXfQgRirBlJDA5BHUGvSNBu3vdKgml5kIIY+pBxmvNa9A8HnOhxezN/OuvL60ptx5XFLa4pU1CXxXb3sbVFFFeoAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAV514mQprt2D3YN+YFei1y3jTTWkVb6IZ2DbIB6djWGJjJ03ybkySdubY440opYzskVgcYOemf0res20iW5hcyNbyDIkBjxG4IIOOTt6/SvHwuFbqe3muWXVX0fmXWrJw9jB3j36lbTNTCotpf5ksyQQT96I9mU/0qXxZEf7cJjG7zkRl2857cflWbfWUtlL5cq/KfuOOVceoNdNLJHFpVnq74aaO3EMSkfx9M/hzXpK8k4vocq1VmVbW3h0iFy13bLqTrtKyEkRA89ADk9OtYF4Xa4ZpJ1nc8mRW3Z/Go3dndndizMcknqTTawrxVaDp7IcKvJJSS2EFeheE4ymhQE/xFm/MmuG0+0kvruO3hHzOeT6Dua9NtoUt7eOGMYRFCj6Cry+hKlG0pXN3NVZ86jYkooor0RhRRRQAUUUUAFFFFABRRRQAUUUUAFFFQX95b6fZT3d7MkNtAhkkkc4CqBkk0AT0MAwIYAg8EHvWVoGu2uuJM1pDexrGV5ubV4dwIyGXcBkVp+YmwvuXYM5bPAx1oA4nxDoD2jtcWaF7Y8lRyY//rVz1esFlCglgAe5NZ13oen3Tl5LdQ56shK5/KuedC7vExlSvqjh9O1DyENvcp59k5+aM/w+6+hrc8QQJb+GbOOGTzIRICr+oIYj+dPttK0K71S+0+3nma7shGZ4wx+TeCV5I7gVsyaTazaalgzOYYiMfN8w/H8aI05JNMFB2aZ5xUtrby3UyxW8bSSHoB/niu4Xw5pcJUyIzZOAHkPJrUtba2tB5dtHHFkZwowTUrDvqJUn1KPh/SE0yAliHuHHzsO3sPatagEHOCDjiiulJRVkbJWVkFFBIUEkgAckmgEEAg5BpjCiiigAooooAKKKKACiiigAooooAK5X4pAt4F1JQAS/lJg9OZUH9a6quf8AiBZT3/g3VoLRDJceSZI0HVmQhwB9SuKANq8uEtbOe4kOEiRpG+gBP9K8g0O3MPwzlttQBltLPVo5tQQjO6B2jmfcO6gSZI9FNdF4l8aaRrXg/ULfQr+K4vrq2SIRJktGZnEQD4+6QX6Hng1JoV1b6XqvjCDxFNYwQB7eVySViKPAEC/Me/lHigCP4wIv/CJWdrZ4RUmW4VY+AI4EaXA9vkA/GvQY3WSNXQ5VgCD7GvIBb6pqek6VpUYRJ7bw7O8guFYkCYCOMcdG2KevvXdWOrhPhtBq0W5iulrcKAMksIs4+ueKAOV+HcufGuq3pJxrFtJfc+kdzJGn/jmypPDifZYfBmsJ8t7q80i3rjgziWOSUbvXaVXHoOBxSeFdLv8ARPFHh2wvrmKcNoUsK7IPLMe1oiQxyd3J68d6XwzJ9osvAGnEf6RZmZ7hO8fkRPEcjt87qKAFiHmeE/DgkJY/8JDwScn5bqUj+VWpZGPxlt7jJ8oWZ07H+3t88/piqGjzJcXuk+HhIpv7HXLq6uIh96OFWldGYdgxkjwe+agt57uTXNO1t2hOn3HiSaOM4YSYMT26n02/IPzoAufDT5/FWu/ZgRFA88V2QcB5zdSsmR3YR459CBVbwammj4W65NpzOL5rO4F3Jl8mQLIQeeM4PVa1fB00Vn4w1CEFQuovc495YLh9w+uyVT9F9qoaFf2p+Cuo29vdwTXNrplyJokkDPGcSYDAHI/GgDd8Qq0vwwNtESHu7OG0TnnMuyMf+hVpeAJvP8F6Mc5KWqRH6oNp/Va57VNTh1Wy8KWGgXlncySXcbFlfzEUQxGQhtpyOQnHuK1fhizJ4XNpKVM9neXVtJtzjcsz9M9sEUAdZRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAEUdvDEXMcUaF23NtUDcfU+9QC4sLkT4ltpRE22XDK20rzg+hGDVyudm8J2TsrpLMkm+R3kDZZg+75eeijceBQBvSywxI8kjoiqPmZiBgD1pS8UUfVERQfYACudPhK2JTdcS7V3dFUEgk98Zzycn+LjPSq8ng1PtEJjumEQZjJlBuIxgbSBwfVurd6AOqlliiiaWV0SNASzsQAB35rm1tPs/i465Z/YTp13ZrDcyK2JN6uSjDAO4HcVPI6Drirdl4eS1s721+0vLDdF3cSxq3zNgZ6Y6DpjrzVP8A4RCPzDL/AGjeGXyxFvO0kDkHqOeCcZzjNAHRRtbm5l2GIzjCvjG71APf1pt1Pa2sIe6lhiiVh80jBQG/HvWHa+ErW31CG7E8rPFL5gDAYPpnHU/7R57UTeErWTT7i086ULNcm4LHBOTng569T+lAG7utxKgzF5h3OvTPbJH/AH0PzFEdvbIZBHDCpkzvCqBu9c+vWucfwVZPHKpuLg733ksQSeQcN69P84FW7LwzDa6nBei4lZ4nkkC7VUMXyDnA9Dj/AICPxANuK3hhz5UUaZOTtUDJp6qq52gDJycDvS0UAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z";
const LOGO_AMARELO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAA8ADwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKjnnit0DTSLGpIALHHNJtJXY0m9ESUUUUxBRRRQAUUUUAV765S1gLOwBOQvIGTjPeuK1e6e/upWSRpIIhlN3GF7mug8TwNO9iApKiQ7sEA9M8Z4zwaxSsYupVgDb/KYRNswJOMjg9D+leBmc51JultFW+en9fgepg4xhHn6l/QNTngQw3it9nQD96f8AlnnoD7V1AORkdK4eCVIoHt5J4XAzIySAlXf0JHJx+VdlZArZwBhhhGoI98V1ZZWlKPs272/qxhjIJS5krXJqKKK9U4gqG8uEtLaSeQMVQZwoyT6AVNUF/b/a7SWHfsLDhsZ2nqDj60AUb6+024hnt7uQAIQsqkHKMduOR3y6/nWLFBbWWoSxPqAKwNtZZIzlSyEjB+n4dqkvNKh8y4S5vrkSSP5sjJbt8x+U4BAPy/KvHPTrTL21tJpnu47m4dLmX96DE3Ax/Dx/u/ka56uFpVZKc1qjWFacE4xejGWNrpdncq15fLI6fMECEDgMcn1/1bflXUR31vJMkKSAyuGIUgg/LgN+W4fnXLSaXZsUaS8uWeSMjJtWI5RlJxjj/WN+ftW1Y6YPtkN8LlmUB9iCPYMPycg89QMfSnQw9PDx5aasKpVnVd5s2KKKK3MwooooAKKKKACiiigAooooA//Z";

const DEFAULT_CONFIG={
  valorHoraAvulsa:38,valorHoraFixa:33,valorHoraQuinzenal:38,valorParceria:50,pixChave:"yasminmendes08@gmail.com",pixTitular:"Yasmin Mendes Lima",nomeClinica:"Casa Aquarela",horaInicio:"08:00",horaFim:"21:00",
  salas:[
    {id:"sala1",label:"Sala 1",cor:"#B5590A",corLight:"#FDEFD8"},
    {id:"sala2",label:"Sala 2",cor:"#4A7C4E",corLight:"#E8F5E9"},
    {id:"sala3",label:"Sala 3",cor:"#6B8FAF",corLight:"#EAF2FA",bloqueada:true},
  ],
  periodos:{
    manha:{label:"Manhã",inicio:"08:00",fim:"13:00",valor:115},
    tarde:{label:"Tarde",inicio:"13:00",fim:"17:00",valor:115},
    noite:{label:"Noite",inicio:"17:00",fim:"21:00",valor:125},
  },
  faixasDescontoVolume:[
    {horas:20,pct:10},
    {horas:30,pct:15},
    {horas:40,pct:20},
  ],
};

const uid=()=>Math.random().toString(36).slice(2,10);
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>d?new Date(d+"T12:00:00").toLocaleDateString("pt-BR"):"—";
const fmtR=v=>Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const diaSem=d=>DIAS_SEMANA[new Date(d+"T12:00:00").getDay()];
const calcHoras=(ini,fim)=>{const[h1,m1]=ini.split(":").map(Number),[h2,m2]=fim.split(":").map(Number);const diff=(h2*60+m2)-(h1*60+m1);return diff>0?diff/60:0;};
const horaParaMin=h=>{const[hh,mm]=h.split(":").map(Number);return hh*60+mm;};
const nomeAbrev=(n="")=>{const p=n.trim().split(/\s+/);if(p.length<=1)return n;return p[0]+" "+p[p.length-1];};
const conflito=(reservas,nova,excludeIds=[])=>reservas.some(r=>!excludeIds.includes(r.id)&&r.date===nova.date&&r.sala===nova.sala&&horaParaMin(r.horaInicio)<horaParaMin(nova.horaFim)&&horaParaMin(r.horaFim)>horaParaMin(nova.horaInicio));
// Retorna a reserva conflitante com mais detalhes (para exibir mensagem clara ao usuário)
const conflitoDetalhe=(reservas,nova,excludeIds=[])=>reservas.find(r=>!excludeIds.includes(r.id)&&r.date===nova.date&&r.sala===nova.sala&&horaParaMin(r.horaInicio)<horaParaMin(nova.horaFim)&&horaParaMin(r.horaFim)>horaParaMin(nova.horaInicio))||null;
const addDays=(dateStr,days)=>{const d=new Date(dateStr+"T12:00:00");d.setDate(d.getDate()+days);return d.toISOString().slice(0,10);};
const addMonths=(dateStr,months)=>{const d=new Date(dateStr+"T12:00:00");d.setMonth(d.getMonth()+months);return d.toISOString().slice(0,10);};

const gerarRecorrentes=(base,recorrencia,dataFimCustom)=>{
  if(!recorrencia||recorrencia==="unica")return[base];
  const resultados=[];
  const serieId=uid();
  let dataAtual=base.date;
  // Se não tem data fim, usa 6 meses (renovável via botão estender)
  const dataFim=dataFimCustom||addMonths(base.date,6);
  let i=0;
  while(dataAtual<=dataFim&&i<500){
    resultados.push({...base,id:uid(),date:dataAtual,serieId,recorrencia,serieInicio:base.date,serieFim:dataFim,semFim:!dataFimCustom});
    if(recorrencia==="semanal")dataAtual=addDays(dataAtual,7);
    else if(recorrencia==="parceria")dataAtual=addDays(dataAtual,7);
    else if(recorrencia==="quinzenal")dataAtual=addDays(dataAtual,14);
    else if(recorrencia==="mensal_rec")dataAtual=addMonths(dataAtual,1);
    else break;
    i++;
  }
  return resultados;
};



const podeEditar=(reserva)=>{
  if(!reserva.date||!reserva.horaInicio) return false;
  const agora=new Date();
  const dataReserva=new Date(reserva.date+"T"+reserva.horaInicio+":00");
  const diffHoras=(dataReserva-agora)/(1000*60*60);
  return diffHoras>=12;
};

const diaPermitido=(dateStr,horaInicio)=>{
  const d=new Date(dateStr+"T12:00:00");
  const diaSem=d.getDay(); // 0=dom, 6=sab
  if(diaSem===0) return{ok:false,msg:"Domingos não há atendimento na Casa Aquarela."};
  if(diaSem===6&&horaInicio&&horaParaMin(horaInicio)>=horaParaMin("16:00"))
    return{ok:false,msg:"Aos sábados o atendimento encerra às 16h."};
  return{ok:true};
};

const calcMulta=(reserva)=>{
  if(!reserva.date||!reserva.horaInicio)return{multa:0,pct:0,msg:"Sem cobrança",antecedencia:999};
  // Parceria: cancelamento sempre gratuito
  if(reserva.recorrencia==="parceria")return{multa:0,pct:0,msg:"Reserva de parceria — cancelamento gratuito a qualquer momento.",antecedencia:999};
  const agora=new Date();
  const dataReserva=new Date(reserva.date+"T"+reserva.horaInicio+":00");
  const diffHoras=(dataReserva-agora)/(1000*60*60);
  const valor=Number(reserva.valor||0);
  if(diffHoras>=24)return{multa:0,pct:0,msg:"Cancelamento com mais de 24h de antecedência — sem cobrança.",antecedencia:diffHoras};
  if(diffHoras>=12)return{multa:valor*0.5,pct:50,msg:"Cancelamento entre 12h e 24h antes do horário — multa de 50% do valor reservado.",antecedencia:diffHoras};
  if(diffHoras>0)return{multa:valor,pct:100,msg:"Cancelamento com menos de 12h antes do horário — multa de 100% do valor reservado.",antecedencia:diffHoras};
  return{multa:valor,pct:100,msg:"Horário já iniciado ou encerrado — 100% do valor será cobrado.",antecedencia:0};
};

const vencimentoMes=(mesStr)=>{
  const [ano,mes]=mesStr.split("-").map(Number);
  const proximoMes=mes===12?1:mes+1;
  const proximoAno=mes===12?ano+1:ano;
  return `${proximoAno}-${String(proximoMes).padStart(2,"0")}-10`;
};

// ---------- Cobrança: contas e mensagens compartilhadas (gestor e profissional veem o mesmo valor) ----------
const hojeLocal=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
const primeiroNome=(n="")=>(String(n).trim().split(/\s+/)[0]||"");
const mesAnterior=(mesStr,n=1)=>{const[a,m]=mesStr.split("-").map(Number);const d=new Date(a,m-1-n,1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;};
const nomeMesAno=(mesStr)=>{const[a,m]=mesStr.split("-").map(Number);return `${MONTH_FULL[m-1]}/${a}`;};
const pixInfo=(config)=>({chave:String(config?.pixChave||DEFAULT_CONFIG.pixChave||"").trim(),titular:String(config?.pixTitular||DEFAULT_CONFIG.pixTitular||"").trim()});
const normalizarWhatsApp=(tel)=>{let d=String(tel||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(d.length===10||d.length===11)d="55"+d;return((d.length===12||d.length===13)&&d.startsWith("55"))?d:"";};
const linkWhatsApp=(tel,texto)=>{const n=normalizarWhatsApp(tel);return n?`https://wa.me/${n}?text=${encodeURIComponent(texto)}`:"";};
const escHtml=(t)=>String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const copiarTexto=async(texto)=>{
  try{await navigator.clipboard.writeText(texto);return true;}catch(e){
    try{const ta=document.createElement("textarea");ta.value=texto;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();const ok=document.execCommand("copy");document.body.removeChild(ta);return ok;}catch(e2){return false;}
  }
};
// Mesma conta do relatório de Cobranças: desconto por volume de horas + multas - o que já foi pago
const calcCobrancaUsuario=(userId,mesStr,reservas,lancamentos,config)=>{
  const rs=reservas.filter(r=>r.userId===userId&&(r.date?.slice(0,7)===mesStr||(r.modo==="mensal"&&r.mesMensal===mesStr)));
  const ms=lancamentos.filter(l=>l.userId===userId&&((l.date?.slice(0,7)===mesStr)||(l.criadoEm?.slice(0,7)===mesStr)));
  const totalRes=rs.reduce((s,r)=>s+Number(r.valor||0),0);
  const totalMul=ms.reduce((s,l)=>s+Number(l.valor||0),0);
  const pagoRes=rs.filter(r=>r.pago).reduce((s,r)=>s+Number(r.valor||0),0);
  const pagoMul=ms.filter(l=>l.pago||l.valor===0).reduce((s,l)=>s+Number(l.valor||0),0);
  const horasTotais=rs.reduce((s,r)=>(r.horaInicio&&r.horaFim)?s+calcHoras(r.horaInicio,r.horaFim):s,0);
  const faixas=(config?.faixasDescontoVolume||DEFAULT_CONFIG.faixasDescontoVolume).slice().sort((a,b)=>b.horas-a.horas);
  const faixaAtingida=faixas.find(x=>horasTotais>=x.horas)||null;
  const descontoVolumePct=faixaAtingida?faixaAtingida.pct:0;
  const totalResComDesconto=faixaAtingida?+(totalRes*(1-descontoVolumePct/100)).toFixed(2):totalRes;
  const total=totalRes+totalMul;
  const valorFinal=faixaAtingida?totalResComDesconto+totalMul:total;
  // O que falta pagar já vem com o desconto por volume aplicado (reserva não paga x (1 - desconto) + multas não pagas)
  const fator=faixaAtingida?(1-descontoVolumePct/100):1;
  const pendenteReservas=+((totalRes-pagoRes)*fator).toFixed(2);
  const pendenteMultas=+(totalMul-pagoMul).toFixed(2);
  const pendente=Math.max(0,+(pendenteReservas+pendenteMultas).toFixed(2));
  const pago=Math.max(0,+(valorFinal-pendente).toFixed(2));
  return{reservas:rs,multas:ms,totalRes,totalMul,total,pago,horasTotais,faixaAtingida,descontoVolumePct,totalResComDesconto,valorFinal,pendente,pendenteReservas,pendenteMultas};
};
const msgCobranca=({nome,mesStr,valor,config})=>{
  const venc=vencimentoMes(mesStr);
  const{chave,titular}=pixInfo(config);
  const linhaVenc=hojeLocal()>venc?`Vencimento: ${fmt(venc)} (já passou)`:`Vencimento: ${fmt(venc)}`;
  const linhaPix=chave?`\n\nPix (e-mail): ${chave}${titular?`\nConfira se aparece o nome ${titular} antes de confirmar.`:""}`:"";
  return `Olá, ${primeiroNome(nome)}! Tudo bem?\n\nPassando para enviar o fechamento de ${nomeMesAno(mesStr)} na ${config?.nomeClinica||"Casa Aquarela"}.\n\nValor: ${fmtR(valor)}\n${linhaVenc}${linhaPix}\n\nQualquer dúvida é só me chamar. Obrigado!`;
};


// Helper: carrega coleção uma vez (sem listener contínuo)
const fetchCollection=async(col)=>{
  const snap=await getDocs(collection(db,col));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
};

const cleanObj=(obj)=>Object.fromEntries(Object.entries(obj).filter(([,v])=>v!==undefined));

// ---------- Renovação de horários fixos (semanal, quinzenal, parceria) ----------
// Mesma regra nos três níveis (uma reserva, um profissional, todos): a série vai até 6 meses a partir de hoje,
// pulando datas que conflitem com outras reservas ou caiam em dia sem atendimento.
const DIAS_SEMANA_FALADO=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
const horaFalada=(h="")=>{const[hh,mm]=String(h).split(":");return mm&&mm!=="00"?`${Number(hh)}h${mm}`:`${Number(hh)}h`;};
const ehFixa=(r)=>!!(r&&r.date&&(r.recorrencia==="semanal"||r.recorrencia==="quinzenal"||r.recorrencia==="parceria"));
const chaveSerie=(r)=>`${r.userId||r.userName||"?"}|${r.sala}|${r.horaInicio}|${r.horaFim}|${new Date(r.date+"T12:00:00").getDay()}|${r.recorrencia}`;
const planejarRenovacao=(todas,hoje,filtro,incluirFixas)=>{
  const dataLimite=addMonths(hoje,6);
  const grupos={};
  todas.filter(ehFixa).forEach(r=>{const k=chaveSerie(r);(grupos[k]||(grupos[k]=[])).push(r);});
  const novas=[],conflitos=[],fixas=[],paraAtualizar=[],resumo=[];
  let series=0;
  for(const [k,lista] of Object.entries(grupos)){
    if(filtro&&!filtro(k,lista[0]))continue;
    const sorted=lista.slice().sort((a,b)=>a.date.localeCompare(b.date));
    if(!sorted.some(r=>r.date>=hoje))continue; // série já encerrada
    const temFim=sorted.some(r=>r.semFim===false);
    if(temFim&&!incluirFixas){fixas.push(sorted[sorted.length-1]);continue;}
    const ultima=sorted[sorted.length-1];
    const modelo=[...sorted].reverse().find(r=>!r.excecao)||ultima;
    const intervalo=modelo.recorrencia==="quinzenal"?14:7;
    const existentes=new Set(sorted.map(r=>r.date));
    const serieId=modelo.serieId||uid();
    const serieInicio=modelo.serieInicio||sorted[0].date;
    const daSerie=[];
    let d=addDays(ultima.date,intervalo);
    while(d<=dataLimite){
      if(!existentes.has(d)){
        const nova={...modelo,date:d,serieId,serieInicio,serieFim:dataLimite,semFim:true};
        delete nova.id;delete nova.pago;delete nova.excecao;
        const dia=diaPermitido(d,modelo.horaInicio);
        const ocupante=dia.ok?(conflitoDetalhe(todas,nova,[])||conflitoDetalhe(novas,nova,[])):null;
        if(!dia.ok)conflitos.push({date:d,r:modelo,motivo:"dia sem atendimento"});
        else if(ocupante)conflitos.push({date:d,r:modelo,motivo:`ocupado por ${ocupante.userName||"outro profissional"}`});
        else daSerie.push(nova);
      }
      d=addDays(d,intervalo);
    }
    if(daSerie.length){
      series++;novas.push(...daSerie);
      if(temFim)sorted.filter(r=>r.semFim===false&&r.id).forEach(r=>paraAtualizar.push(r.id));
      resumo.push({r:modelo,de:ultima.date,ate:daSerie[daSerie.length-1].date});
    }
  }
  return{novas,conflitos,fixas,paraAtualizar,resumo,series,dataLimite};
};
// Carrega o período, mostra o que vai ser criado, pede confirmação e grava. Retorna null se cancelado.
const executarRenovacao=async({carregarIntervalo,setReservas,filtro,incluirFixas,titulo,salas,listarFaltando})=>{
  const hoje=hojeLocal();
  const todas=await carregarIntervalo(hoje,addMonths(hoje,7));
  const plano=planejarRenovacao(todas,hoje,filtro,incluirFixas);
  const salaLabel=(id)=>(salas||[]).find(x=>x.id===id)?.label||id;
  const nomeSerie=(r)=>`${r.userName||"?"} · ${DIAS_SEMANA_FALADO[new Date(r.date+"T12:00:00").getDay()]} ${r.horaInicio}–${r.horaFim} · ${salaLabel(r.sala)}`;
  const linhasResumo=plano.resumo.slice(0,12).map(x=>`• ${nomeSerie({...x.r,date:x.de})}: de ${fmt(x.de)} até ${fmt(x.ate)}`).join("\n")+(plano.resumo.length>12?`\n... e mais ${plano.resumo.length-12}`:"");
  const textoConf=plano.conflitos.length?`\n\nDATAS PULADAS (${plano.conflitos.length}), para você resolver caso a caso:\n${plano.conflitos.slice(0,15).map(c=>`• ${c.r.userName||"?"} · ${fmt(c.date)} ${c.r.horaInicio} (${c.motivo})`).join("\n")}${plano.conflitos.length>15?`\n... e mais ${plano.conflitos.length-15}`:""}`:"";
  const textoFixas=plano.fixas.length?`\n\nNÃO renovados (têm data final definida): ${[...new Set(plano.fixas.map(nomeSerie))].slice(0,10).join("; ")}. Para renovar um deles, abra a reserva e use "Renovar este horário".`:"";
  let textoFalta="";
  if(listarFaltando){
    const chave=r=>`${r.userId||r.userName||"?"}|${r.sala}|${r.horaInicio}|${new Date(r.date+"T12:00:00").getDay()}`;
    const longe=addDays(hoje,60);
    const comContinuacao=new Set([...todas,...plano.novas].filter(r=>r.date>=longe).map(chave));
    const fixasSet=new Set(plano.fixas.map(chave));
    const faltando={};
    for(const r of todas){
      if(!r.date||r.date<hoje||r.date>addDays(hoje,28))continue;
      const k=chave(r);
      if(comContinuacao.has(k)||faltando[k])continue;
      const ult=todas.filter(x=>x.date&&chave(x)===k).map(x=>x.date).sort().pop();
      const motivo=(r.semFim===false||fixasSet.has(k))?"série com data final definida"
        :ehFixa(r)?`não consegui estender (me avise), última data nesse horário: ${fmt(ult)}`
        :"reserva avulsa, não marcada como fixa";
      faltando[k]=`• ${nomeSerie(r)} (${motivo})`;
    }
    const lista=Object.values(faltando);
    if(lista.length)textoFalta=`\n\nNÃO serão repetidos em ${plano.dataLimite.slice(0,7)}:\n${lista.slice(0,40).join("\n")}${lista.length>40?`\n... e mais ${lista.length-40}`:""}`;
  }
  if(plano.novas.length===0){
    alert("Nada novo para criar."+textoConf+textoFixas+textoFalta);
    return{criadas:0,series:0,conflitos:plano.conflitos.length};
  }
  if(!window.confirm(`${titulo}\n\nVai criar ${plano.novas.length} reserva(s) em ${plano.series} horário(s), até ${fmt(plano.dataLimite)}.\n\n${linhasResumo}${textoConf}${textoFixas}${textoFalta}\n\nContinuar?`))return null;
  const comIds=[];
  for(let i=0;i<plano.novas.length;i+=400){
    const batch=writeBatch(db);
    plano.novas.slice(i,i+400).forEach(r=>{
      const ref=doc(collection(db,"reservas"));
      batch.set(ref,cleanObj(r));
      comIds.push({...r,id:ref.id});
    });
    await comTimeout(batch.commit());
  }
  // Séries que tinham data final definida passam a seguir a nova data, para o botão global não pulá-las depois
  for(let i=0;i<plano.paraAtualizar.length;i+=400){
    const batch=writeBatch(db);
    plano.paraAtualizar.slice(i,i+400).forEach(id=>batch.update(doc(db,"reservas",id),{semFim:true,serieFim:plano.dataLimite}));
    await comTimeout(batch.commit());
  }
  const atualizar=new Set(plano.paraAtualizar);
  setReservas(prev=>[...prev.map(x=>atualizar.has(x.id)?{...x,semFim:true,serieFim:plano.dataLimite}:x),...comIds]);
  return{criadas:comIds.length,series:plano.series,conflitos:plano.conflitos.length,dataLimite:plano.dataLimite};
};

// ── Gravação confiável ─────────────────────────────────────────────
// Erro de regra de negócio (mensagem já pronta para mostrar ao usuário)
const erroNegocio=(msg)=>Object.assign(new Error(msg),{negocio:true});
// Espera o servidor confirmar; se não responder em 25s, falha com mensagem clara
const comTimeout=(p,ms=25000)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(Object.assign(new Error("timeout"),{code:"timeout"})),ms))]);
// Traduz erro do Firebase em mensagem que o profissional entende
const msgErro=(e)=>{
  if(e?.negocio)return e.message;
  const c=String(e?.code||"");
  if(c==="timeout")return "O servidor não respondeu a tempo. Verifique sua internet, confira a agenda e, se o horário não aparecer, tente de novo.";
  if(c.includes("resource-exhausted"))return "O sistema atingiu o limite diário de uso do banco de dados. Tente novamente mais tarde e avise o gestor.";
  if(c.includes("permission-denied"))return "Sem permissão para salvar. Saia do app, entre de novo e tente outra vez.";
  if(c.includes("unavailable")||c.includes("network"))return "Sem conexão com o servidor. Verifique sua internet e tente de novo.";
  return "Não foi possível salvar. Tente de novo. (Detalhe técnico: "+(e?.message||"erro desconhecido")+")";
};
// Grava/apaga várias reservas em lote. Cada lote é atômico (tudo ou nada) e só termina
// quando o servidor confirma. ops: [{tipo:"set",id,data} | {tipo:"delete",id}]
const gravarLote=async(ops)=>{
  for(let i=0;i<ops.length;i+=450){
    const batch=writeBatch(db);
    ops.slice(i,i+450).forEach(o=>{
      const ref=doc(db,"reservas",o.id);
      if(o.tipo==="delete")batch.delete(ref);else batch.set(ref,o.data);
    });
    await comTimeout(batch.commit());
  }
};

// Busca reservas com uma consulta (com limite de tempo)
const buscarReservas=async(q)=>{
  const snap=await comTimeout(getDocs(q),30000);
  return snap.docs.map(d=>({id:d.id,...d.data()}));
};
// Junta reservas por id (as novas substituem as antigas)
const mesclarReservas=(atuais,novas)=>{
  const m=new Map(atuais.map(r=>[r.id,r]));
  novas.forEach(r=>m.set(r.id,r));
  return [...m.values()];
};
// Garante que um período está carregado e informa o estado para a tela
const useIntervalo=(carregarIntervalo,ini,fim)=>{
  const[carregando,setCarregando]=useState(true);
  const[erroCarga,setErroCarga]=useState("");
  useEffect(()=>{
    let vivo=true;
    setCarregando(true);setErroCarga("");
    carregarIntervalo(ini,fim)
      .catch(e=>{if(vivo)setErroCarga(msgErro(e));})
      .finally(()=>{if(vivo)setCarregando(false);});
    return()=>{vivo=false;};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[ini,fim]);
  return{carregando,erroCarga};
};

const Card=({children,style={}})=>(<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:20,...style}}>{children}</div>);
const Badge=({label,bg,color})=>(<span style={{background:bg,color,border:`1px solid ${color}44`,borderRadius:6,padding:"2px 9px",fontSize:12,fontWeight:600,whiteSpace:"nowrap"}}>{label}</span>);
const Btn=({children,onClick,variant="primary",small,style={},disabled,full})=>{
  const v={
    primary:{background:C.accent,color:"#fff",border:`1px solid ${C.accent}`},
    secondary:{background:C.white,color:C.text,border:`1px solid ${C.border}`},
    danger:{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}44`},
    ghost:{background:"transparent",color:C.muted,border:"none"},
    success:{background:C.successLight,color:C.success,border:`1px solid ${C.success}44`},
    warning:{background:C.warningLight,color:C.warning,border:`1px solid ${C.warning}44`},
  };
  return(<button onClick={disabled?undefined:onClick} style={{...v[variant],borderRadius:8,cursor:disabled?"not-allowed":"pointer",fontWeight:600,fontSize:small?12:14,padding:small?"5px 11px":"9px 18px",fontFamily:"inherit",opacity:disabled?0.5:1,width:full?"100%":undefined,...style}}>{children}</button>);
};
const Field=({label,value,onChange,type="text",options,placeholder,style={},helper})=>(
  <div style={{marginBottom:14}}>
    {label&&<label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>{label}</label>}
    {options?<select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 11px",fontSize:14,fontFamily:"inherit",...style}}>{options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}</select>
    :<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 11px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box",...style}}/>}
    {helper&&<div style={{fontSize:11,color:C.muted,marginTop:4}}>{helper}</div>}
  </div>
);
const Modal=({title,onClose,children,wide})=>(
  <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"#00000060",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:28,width:"100%",maxWidth:wide?680:500,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 20px 60px #0003"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
        <h3 style={{margin:0,color:C.text,fontSize:18,fontWeight:700}}>{title}</h3>
        <Btn variant="ghost" small onClick={onClose}>✕</Btn>
      </div>
      {children}
    </div>
  </div>
);
const Stat=({label,value,color=C.accent,sub})=>(
  <Card style={{padding:"14px 16px"}}>
    <div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4,lineHeight:1.2}}>{label}</div>
    <div style={{fontSize:20,fontWeight:800,color,marginBottom:sub?2:0,lineHeight:1.2}}>{value}</div>
    {sub&&<div style={{fontSize:11,color:C.muted}}>{sub}</div>}
  </Card>
);
const SalaTag=({salaId,salas})=>{const s=salas?.find(x=>x.id===salaId);if(!s)return null;return<Badge label={s.label} bg={s.corLight} color={s.cor}/>;};

function LoginScreen({onLogin}){
  const[tela,setTela]=useState("login"); // login | cadastro
  const[email,setEmail]=useState("");
  const[senha,setSenha]=useState("");
  const[nome,setNome]=useState("");
  const[confirma,setConfirma]=useState("");
  const[erro,setErro]=useState("");
  const[show,setShow]=useState(false);
  const[loading,setLoading]=useState(false);

  const entrar=async()=>{
    setErro("");setLoading(true);
    try{
      await signInWithEmailAndPassword(auth,email,senha);
    }catch(e){
      setErro("E-mail ou senha incorretos.");
    }
    setLoading(false);
  };

  const cadastrar=async()=>{
    setErro("");
    if(!nome.trim())return setErro("Informe seu nome completo.");
    if(!email.trim())return setErro("Informe seu e-mail.");
    if(senha.length<6)return setErro("A senha precisa ter pelo menos 6 caracteres.");
    if(senha!==confirma)return setErro("As senhas não coincidem.");
    setLoading(true);
    try{
      const cred=await createUserWithEmailAndPassword(auth,email,senha);
      await setDoc(doc(db,"users",cred.user.uid),{
        uid:cred.user.uid,
        email:email,
        nome:nome.trim(),
        role:"professional",
        color:"#8BAF8A",
        criadoEm:new Date().toISOString()
      });
    }catch(e){
      if(e.code==="auth/email-already-in-use")setErro("Este e-mail já está cadastrado.");
      else if(e.code==="auth/weak-password")setErro("A senha precisa ter pelo menos 6 caracteres.");
      else if(e.code==="auth/invalid-email")setErro("E-mail inválido.");
      else setErro("Erro ao cadastrar. Tente novamente.");
    }
    setLoading(false);
  };

  const trocarTela=(t)=>{setTela(t);setErro("");setEmail("");setSenha("");setNome("");setConfirma("");};

  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"system-ui,-apple-system,sans-serif",padding:20}}>
      <div style={{width:"100%",maxWidth:380}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <img src={LOGO_VERDE} alt="Casa Aquarela" style={{width:140,height:140,objectFit:"contain",margin:"0 auto 8px",display:"block"}}/>
          <p style={{color:C.muted,margin:0,fontSize:13}}>Agenda & Salas</p>
        </div>

        {/* Abas login/cadastro */}
        <div style={{display:"flex",background:C.surfaceAlt,borderRadius:10,padding:4,marginBottom:20}}>
          <button onClick={()=>trocarTela("login")} style={{flex:1,padding:"9px",border:"none",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontWeight:600,fontSize:14,background:tela==="login"?C.white:"transparent",color:tela==="login"?C.text:C.muted,boxShadow:tela==="login"?"0 1px 4px #00000015":"none",transition:"all 0.15s"}}>
            Entrar
          </button>
          <button onClick={()=>trocarTela("cadastro")} style={{flex:1,padding:"9px",border:"none",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontWeight:600,fontSize:14,background:tela==="cadastro"?C.white:"transparent",color:tela==="cadastro"?C.text:C.muted,boxShadow:tela==="cadastro"?"0 1px 4px #00000015":"none",transition:"all 0.15s"}}>
            Criar conta
          </button>
        </div>

        <Card>
          {tela==="login"?(
            <>
              <Field label="E-mail" type="email" value={email} onChange={setEmail} placeholder="seu@email.com"/>
              <div style={{marginBottom:14}}>
                <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>Senha</label>
                <div style={{position:"relative"}}>
                  <input type={show?"text":"password"} value={senha} onChange={e=>setSenha(e.target.value)} onKeyDown={e=>e.key==="Enter"&&entrar()} placeholder="••••••••" style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 40px 8px 11px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}/>
                  <button onClick={()=>setShow(s=>!s)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:C.muted,fontSize:14}}>{show?"🙈":"👁️"}</button>
                </div>
              </div>
              {erro&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:14}}>{erro}</div>}
              <Btn full onClick={entrar} disabled={loading} style={{padding:"11px 18px",fontSize:15}}>{loading?"Entrando...":"Entrar"}</Btn>
              <div style={{textAlign:"center",marginTop:12}}>
                <button onClick={async()=>{
                  if(!email){setErro("Digite seu e-mail acima primeiro.");return;}
                  try{
                    await sendPasswordResetEmail(auth,email);
                    setErro("");
                    alert("E-mail de redefinição enviado! Verifique sua caixa de entrada.");
                  }catch(e){
                    setErro("E-mail não encontrado.");
                  }
                }} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontFamily:"inherit",fontSize:12,textDecoration:"underline",padding:0}}>
                  Esqueci minha senha
                </button>
              </div>
            </>
          ):(
            <>
              <Field label="Nome completo *" value={nome} onChange={setNome} placeholder="Nome Sobrenome"/>
              <Field label="E-mail *" type="email" value={email} onChange={setEmail} placeholder="seu@email.com"/>
              <div style={{marginBottom:14}}>
                <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>Senha *</label>
                <div style={{position:"relative"}}>
                  <input type={show?"text":"password"} value={senha} onChange={e=>setSenha(e.target.value)} placeholder="Mínimo 6 caracteres" style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 40px 8px 11px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}/>
                  <button onClick={()=>setShow(s=>!s)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:C.muted,fontSize:14}}>{show?"🙈":"👁️"}</button>
                </div>
              </div>
              <Field label="Confirmar senha *" type="password" value={confirma} onChange={setConfirma} placeholder="Repita a senha"/>
              {erro&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:14}}>{erro}</div>}
              <Btn full onClick={cadastrar} disabled={loading} style={{padding:"11px 18px",fontSize:15}}>{loading?"Cadastrando...":"Criar minha conta"}</Btn>
              <p style={{textAlign:"center",color:C.muted,fontSize:12,margin:"12px 0 0"}}>Ao criar uma conta você concorda com as regras de uso da Casa Aquarela.</p>
            </>
          )}
        </Card>
        <p style={{textAlign:"center",color:C.muted,fontSize:12,marginTop:16}}>
          {tela==="login"?"Não tem conta? ":"Já tem conta? "}
          <button onClick={()=>trocarTela(tela==="login"?"cadastro":"login")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:600,padding:0}}>
            {tela==="login"?"Criar conta":"Fazer login"}
          </button>
        </p>
      </div>
    </div>
  );
}

function ModalExcluir({reserva,onClose,onConfirm}){
  const[opcao,setOpcao]=useState("somente");
  const[loading,setLoading]=useState(false);
  // Tem série se tem serieId OU se tem recorrência definida (reservas antigas sem serieId)
  const temSerie=!!(reserva.serieId&&reserva.serieId!=="null")||(!!reserva.recorrencia&&reserva.recorrencia!=="unica");
  const handleExcluir=async()=>{
    if(loading)return;
    setLoading(true);
    try{
      await onConfirm(opcao);
    }catch(e){
      alert("Não foi possível excluir.\n\n"+msgErro(e));
      setLoading(false);
    }
  };
  return(
    <Modal title="Excluir reserva" onClose={onClose}>
      {temSerie&&(
        <div style={{marginBottom:16}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>O que deseja excluir?</label>
          {[["somente","Somente esta reserva"],["proximos","Esta e as próximas da série"],["todos","Todas as reservas desta série"]].map(([v,l])=>(
            <label key={v} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",border:`1px solid ${opcao===v?C.accent:C.border}`,borderRadius:8,marginBottom:8,cursor:"pointer",background:opcao===v?C.accentLight:C.white}}>
              <input type="radio" checked={opcao===v} onChange={()=>setOpcao(v)} style={{accentColor:C.accent}}/>
              <span style={{fontSize:14,color:C.text}}>{l}</span>
            </label>
          ))}
        </div>
      )}
      {!temSerie&&<p style={{color:C.textMid,fontSize:14,marginBottom:16}}>Confirma a exclusão desta reserva?</p>}
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <Btn variant="secondary" onClick={onClose}>Cancelar</Btn>
        <Btn variant="danger" onClick={handleExcluir} disabled={loading}>{loading?"Excluindo...":"Excluir"}</Btn>
      </div>
    </Modal>
  );
}

function ModalReserva({onClose,onSave,reservas,config,userProfile,editando,inicial,users,isManager,escopoEdicao}){
  const base=editando||inicial||{};
  const isEdit=!!editando;
  const editandoSomente=isEdit&&escopoEdicao==="somente"; // editar só esta ocorrência
  const salas=config.salas||[];
  const periodos=config.periodos;
  const[sala,setSala]=useState(base.sala||salas[0]?.id||"sala1");
  const[data,setData]=useState(base.date||today());
  const[modo,setModo]=useState(base.modo||"avulsa");
  const[periodo,setPeriodo]=useState(base.periodo||"manha");
  const[hIni,setHIni]=useState(base.horaInicio||"09:00");
  const[hFim,setHFim]=useState(base.horaFim||"10:00");
  const[mesMensal,setMesMensal]=useState(base.mesMensal||today().slice(0,7));
  const[recorrencia,setRecorrencia]=useState(base.recorrencia||"unica");
  const[modalidade,setModalidade]=useState(base.modalidade||"presencial");
  const[notes,setNotes]=useState(base.notes||"");
  const[profSel,setProfSel]=useState(base.userId||userProfile.uid);
  const[tipoFim,setTipoFim]=useState("continua"); // continua | semanas | data
  const[semanas,setSemanas]=useState("6");
  const[dataFim,setDataFim]=useState("");
  const[erro,setErro]=useState("");
  const[salvando,setSalvando]=useState(false);
  const[salvo,setSalvo]=useState(false);
  const[aviso,setAviso]=useState("");

  const hStart=horaParaMin(config.horaInicio||"08:00");
  const hEnd=horaParaMin(config.horaFim||"21:00");
  const horaOptions=[];
  // Apenas horas cheias (08:00, 09:00, ..., 21:00)
  for(let m=hStart;m<=hEnd;m+=60){const hh=Math.floor(m/60);const ts=String(hh).padStart(2,"0")+":00";horaOptions.push({value:ts,label:ts});}

  let horaInicio="",horaFim="",valor=0,resumoValor="";
  if(modo==="avulsa"){
    horaInicio=hIni;horaFim=hFim;
    const h=calcHoras(hIni,hFim);
    const taxaHora=recorrencia==="semanal"?(config.valorHoraFixa||33):recorrencia==="parceria"?(config.valorParceria||50):recorrencia==="quinzenal"?(config.valorHoraQuinzenal||38):(config.valorHoraAvulsa||38);
    valor=+(h*taxaHora).toFixed(2);
    resumoValor=fmtR(valor)+(recorrencia==="semanal"?" (tarifa hora fixa)":"");
  }
  else if(modo==="periodo"){const p=periodos[periodo];horaInicio=p.inicio;horaFim=p.fim;valor=Number(p.valor||0);resumoValor=fmtR(valor);}

  const salvar=async()=>{
    if(salvando||salvo)return; // evita duplo clique
    setErro("");
    if(!data)return setErro("Preencha a data.");
    if(!sala)return setErro("Selecione uma sala.");
    if(modo==="avulsa"&&horaParaMin(hFim)<=horaParaMin(hIni))return setErro("Horário de fim deve ser após o início.");
    const permissao=diaPermitido(data,horaInicio||hIni);
    if(!permissao.ok)return setErro(permissao.msg);

    // Quando edita só esta ocorrência, preserva valor e recorrência originais
    const valorFinal=editandoSomente?(editando.valor||0):(valor||0);
    const recorrenciaFinal=editandoSomente?(editando.recorrencia||"unica"):(recorrencia||"unica");

    const dadosBase={
      id:isEdit?editando.id:uid(),
      date:data,sala,horaInicio,horaFim,
      modo:modo,
      periodo:modo==="periodo"?periodo:null,
      valor:valorFinal,
      userId:profSel||userProfile.uid,
      userName:(users?.find(u=>u.uid===profSel)?.nome||userProfile.displayName||userProfile.nome||userProfile.email||""),
      userColor:(users?.find(u=>u.uid===profSel)?.color||userProfile.color||"#4A7C4E"),
      modalidade:modalidade||"presencial",
      notes:(notes||"").trim(),
      recorrencia:recorrenciaFinal,
      // Quando edita só esta ocorrência, mantém o serieId mas marca como exceção
      serieId:editandoSomente?(editando.serieId||null):null,
      serieInicio:editandoSomente?(editando.serieInicio||null):null,
      serieFim:editandoSomente?(editando.serieFim||null):null,
      excecao:editandoSomente?true:undefined,
    };
    if(!isEdit){
      const nova={date:data,sala,horaInicio,horaFim};
      const c=conflitoDetalhe(reservas,nova,[]);
      if(c)return setErro(`Conflito: ${c.userName||"outro profissional"} já tem reserva nessa sala em ${fmt(c.date)} das ${c.horaInicio} às ${c.horaFim}.`);
    }
    let dataFimCustom=null;
    if(!editandoSomente&&recorrencia!=="unica"){
      if(tipoFim==="semanas"&&semanas){
        const nSem=parseInt(semanas)||6;
        const interval=recorrencia==="quinzenal"?14:7;
        dataFimCustom=addDays(data,(nSem-1)*interval);
      } else if(tipoFim==="data"&&dataFim){
        dataFimCustom=dataFim;
      }
      // se "continua", dataFimCustom fica null e usa 6 meses
    }
    const geradas=isEdit?[dadosBase]:gerarRecorrentes(dadosBase,recorrencia,dataFimCustom);
    // Só fecha depois que o servidor confirmar; qualquer falha aparece aqui, com o motivo
    setSalvando(true);
    try{
      const res=await onSave(geradas,isEdit,editandoSomente,{dataFimCustom});
      setSalvando(false);
      setSalvo(true);
      if(res?.aviso){setAviso(res.aviso);setTimeout(onClose,4500);}
      else setTimeout(onClose,900);
    }catch(e){
      console.error(e);
      setSalvando(false);
      setErro(msgErro(e));
    }
  };

  const tarifaAvulsa=recorrencia==="semanal"?fmtR(config.valorHoraFixa||33)+"/h (fixa)":recorrencia==="parceria"?fmtR(config.valorParceria||50)+"/h (parceria)":recorrencia==="quinzenal"?fmtR(config.valorHoraQuinzenal||38)+"/h":fmtR(config.valorHoraAvulsa||38)+"/h";
  const modoBtn=(m,label,sub)=>(<button onClick={()=>setModo(m)} style={{flex:1,padding:"10px 8px",border:`2px solid ${modo===m?C.accent:C.border}`,borderRadius:10,background:modo===m?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit"}}><div style={{fontWeight:700,fontSize:13,color:modo===m?C.accent:C.text}}>{label}</div><div style={{fontSize:11,color:C.muted,marginTop:2}}>{m==="avulsa"?tarifaAvulsa:sub}</div></button>);

  // Wizard: passo atual (edição usa fluxo simples direto)
  const[passo,setPasso]=useState(1);
  // Passos: 1=Sala+Modalidade, 2=Recorrência+Tipo+Duração, 3=Profissional(gestor)
  const totalPassos=isManager?3:2;

  const avancar=()=>{
    setErro("");
    if(passo===1){
      if(!sala)return setErro("Selecione uma sala.");
      setPasso(2);
    } else if(passo===2){
      setPasso(3);
    }
  };
  const voltar=()=>{setErro("");setPasso(p=>p-1);};

  // Indicador de passos
  const StepDot=({n})=>(
    <div style={{display:"flex",alignItems:"center",gap:4}}>
      <div style={{width:24,height:24,borderRadius:"50%",background:passo>=n?C.accent:C.border,color:passo>=n?"#fff":C.muted,fontSize:12,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{n}</div>
      {n<totalPassos&&<div style={{width:24,height:2,background:passo>n?C.accent:C.border,borderRadius:2}}/>}
    </div>
  );

  // Cabeçalho com data e hora fixas (só na criação)
  const cabecalho=!isEdit&&(
    <div style={{background:C.accentLight,border:`1px solid ${C.accent}33`,borderRadius:10,padding:"10px 14px",marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:18}}>📅</span>
      <div>
        <div style={{fontSize:13,fontWeight:800,color:C.accent}}>{fmt(data)}</div>
        <div style={{fontSize:12,color:C.textMid,fontWeight:600}}>{hIni} – {hFim} · 1 hora</div>
      </div>
    </div>
  );

  if(isEdit){
    // Edição: fluxo completo mas sem wizard
    return(
      <Modal title="Editar Reserva" onClose={onClose}>
        {editandoSomente&&(
          <div style={{background:C.accentLight,border:`1px solid ${C.accent}44`,borderRadius:10,padding:"12px 14px",marginBottom:14}}>
            <div style={{fontWeight:700,color:C.accent,fontSize:14,marginBottom:4}}>✏️ Edição pontual — somente este horário</div>
            <div style={{fontSize:12,color:C.textMid}}>Apenas data, horário e sala mudam nesta ocorrência específica.</div>
          </div>
        )}
        {/* Sala */}
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Sala</label>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {salas.map(s=>(<button key={s.id} onClick={s.bloqueada?()=>alert("🚧 Sala 3 bloqueada."):()=>setSala(s.id)} style={{flex:1,minWidth:80,padding:"10px",border:`2px solid ${sala===s.id?s.cor:C.border}`,borderRadius:10,background:s.bloqueada?"#f0f0f0":sala===s.id?s.corLight:C.white,cursor:s.bloqueada?"not-allowed":"pointer",fontFamily:"inherit",fontWeight:700,color:s.bloqueada?C.muted:sala===s.id?s.cor:C.textMid,fontSize:14,opacity:s.bloqueada?0.6:1}}>{s.label}{s.bloqueada&&<div style={{fontSize:9,color:C.muted,fontWeight:500,marginTop:2}}>Em reforma</div>}</button>))}
          </div>
        </div>
        {/* Data */}
        <Field label="Data" type="date" value={data} onChange={setData}/>
        {/* Horário */}
        {modo==="avulsa"&&(
          <div>
            <Field label="Início" value={hIni} onChange={v=>{setHIni(v);const[hh,mm]=v.split(":").map(Number);const fH=hh+1;if(fH<=23)setHFim(String(fH).padStart(2,"0")+":"+String(mm).padStart(2,"0"));}} options={horaOptions}/>
            <div style={{background:C.accentLight,border:`1px solid ${C.accent}33`,borderRadius:8,padding:"8px 14px",fontSize:13,color:C.textMid,marginTop:-8,marginBottom:14}}>
              <strong style={{color:C.accent}}>{hIni} – {hFim}</strong>
            </div>
          </div>
        )}
        {modo==="periodo"&&(<div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Período</label>
          <div style={{display:"flex",gap:8}}>{Object.entries(periodos).map(([k,p])=>(<button key={k} onClick={()=>setPeriodo(k)} style={{flex:1,padding:"10px 8px",border:`2px solid ${periodo===k?C.accent:C.border}`,borderRadius:10,background:periodo===k?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit"}}><div style={{fontWeight:700,fontSize:13,color:periodo===k?C.accent:C.text}}>{p.label}</div><div style={{fontSize:11,color:C.muted,marginTop:2}}>{p.inicio}–{p.fim}</div></button>))}</div>
        </div>)}
        {/* Recorrência — só se não for edição pontual */}
        {!editandoSomente&&(
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Recorrência</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {[{value:"unica",label:"Avulsa"},{value:"semanal",label:"Semanal"},{value:"quinzenal",label:"Quinzenal"},{value:"parceria",label:"Parceria"}].map(op=>(
                <button key={op.value} onClick={()=>setRecorrencia(op.value)}
                  style={{flex:"1 1 70px",padding:"9px 8px",border:`2px solid ${recorrencia===op.value?(op.value==="parceria"?C.fixo:C.accent):C.border}`,borderRadius:10,background:recorrencia===op.value?(op.value==="parceria"?C.fixoLight:C.accentLight):C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,color:recorrencia===op.value?(op.value==="parceria"?C.fixo:C.accent):C.textMid}}>
                  {op.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* Modalidade */}
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Modalidade</label>
          <div style={{display:"flex",gap:8}}>
            {[["presencial","🏢 Presencial"],["online","💻 Online"]].map(([v,l])=>(
              <button key={v} onClick={()=>setModalidade(v)} style={{flex:1,padding:"9px",border:`2px solid ${modalidade===v?C.accent:C.border}`,borderRadius:10,background:modalidade===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,color:modalidade===v?C.accent:C.textMid,fontSize:13}}>{l}</button>
            ))}
          </div>
        </div>
        {/* Resumo valor */}
        <div style={{background:C.accentLight,border:`1px solid ${C.accent}33`,borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:14,color:C.text,fontWeight:700}}>{resumoValor}</div>
        {erro&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:12}}>{erro}</div>}
        {salvo&&<div style={{background:C.successLight,color:C.success,border:`1px solid ${C.success}33`,borderRadius:8,padding:"8px 12px",fontSize:13,fontWeight:700,marginBottom:12}}>✓ Salvo!{aviso&&<div style={{fontWeight:500,color:C.warning,marginTop:4}}>⚠️ {aviso}</div>}</div>}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}><Btn variant="secondary" onClick={onClose} disabled={salvando||salvo}>Cancelar</Btn><Btn onClick={salvar} disabled={salvando||salvo}>{salvando?"Salvando...":salvo?"✓ Salvo":"Salvar"}</Btn></div>
      </Modal>
    );
  }

  // NOVA RESERVA: wizard por passos
  return(
    <Modal title="Nova Reserva" onClose={onClose}>
      {/* Indicador de passos */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20,gap:0}}>
        {Array.from({length:totalPassos},(_,i)=><StepDot key={i+1} n={i+1}/>)}
      </div>

      {cabecalho}

      {/* PASSO 1: Sala + Modalidade */}
      {passo===1&&(
        <>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Qual sala?</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {salas.map(s=>(
                <button key={s.id}
                  onClick={s.bloqueada?()=>alert("🚧 A Sala 3 está temporariamente bloqueada.\n\nAguarde orientações da gestão."):()=>setSala(s.id)}
                  style={{flex:1,minWidth:80,padding:"14px 8px",border:`2px solid ${sala===s.id?s.cor:C.border}`,borderRadius:12,background:s.bloqueada?"#f0f0f0":sala===s.id?s.corLight:C.white,cursor:s.bloqueada?"not-allowed":"pointer",fontFamily:"inherit",fontWeight:700,color:s.bloqueada?C.muted:sala===s.id?s.cor:C.textMid,fontSize:15,opacity:s.bloqueada?0.6:1}}>
                  {s.label}
                  {s.bloqueada&&<div style={{fontSize:9,color:C.muted,fontWeight:500,marginTop:3}}>Em reforma</div>}
                </button>
              ))}
            </div>
          </div>
          <div style={{marginBottom:8}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Modalidade</label>
            <div style={{display:"flex",gap:8}}>
              {[["presencial","🏢 Presencial"],["online","💻 Online"]].map(([v,l])=>(
                <button key={v} onClick={()=>setModalidade(v)} style={{flex:1,padding:"12px",border:`2px solid ${modalidade===v?C.accent:C.border}`,borderRadius:12,background:modalidade===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,color:modalidade===v?C.accent:C.textMid,fontSize:13}}>{l}</button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* PASSO 2: Recorrência + Tipo + Duração */}
      {passo===2&&(
        <>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Recorrência</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {[{value:"unica",label:"Avulsa"},{value:"semanal",label:"Semanal"},{value:"quinzenal",label:"Quinzenal"},{value:"parceria",label:"Parceria"}].map(op=>(
                <button key={op.value} onClick={()=>{
                  if(op.value==="parceria"){
                    if(window.confirm("Você confirma que se enquadra no tipo de sublocação por Parceria?\n\nEste tipo é exclusivo para profissionais com acordo especial com a Casa Aquarela."))setRecorrencia(op.value);
                  } else setRecorrencia(op.value);
                }} style={{flex:"1 1 80px",padding:"12px 8px",border:`2px solid ${recorrencia===op.value?(op.value==="parceria"?C.fixo:C.accent):C.border}`,borderRadius:12,background:recorrencia===op.value?(op.value==="parceria"?C.fixoLight:C.accentLight):C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:14,color:recorrencia===op.value?(op.value==="parceria"?C.fixo:C.accent):C.textMid}}>
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Tipo de reserva</label>
            <div style={{display:"flex",gap:8}}>{modoBtn("avulsa","Hora Avulsa",fmtR(config.valorHoraAvulsa)+"/h")}{modoBtn("periodo","Período","valor por período")}</div>
          </div>

          {modo==="periodo"&&(<div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Período</label>
            <div style={{display:"flex",gap:8}}>{Object.entries(periodos).map(([k,p])=>(<button key={k} onClick={()=>setPeriodo(k)} style={{flex:1,padding:"10px 8px",border:`2px solid ${periodo===k?C.accent:C.border}`,borderRadius:10,background:periodo===k?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit"}}><div style={{fontWeight:700,fontSize:13,color:periodo===k?C.accent:C.text}}>{p.label}</div><div style={{fontSize:11,color:C.muted,marginTop:2}}>{p.inicio}–{p.fim}</div><div style={{fontSize:12,color:periodo===k?C.accent:C.textMid,fontWeight:600,marginTop:2}}>{fmtR(p.valor)}</div></button>))}</div>
          </div>)}

          {/* Duração — só para recorrentes */}
          {recorrencia!=="unica"&&(
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Duração da série</label>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
                {[["continua","Sem data fim"],["semanas","Nº de sessões"],["data","Data específica"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setTipoFim(v)} style={{padding:"7px 12px",border:`2px solid ${tipoFim===v?C.accent:C.border}`,borderRadius:8,background:tipoFim===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:600,fontSize:12,color:tipoFim===v?C.accent:C.textMid}}>{l}</button>
                ))}
              </div>
              {tipoFim==="continua"&&<div style={{fontSize:12,color:C.muted}}>A reserva se repete indefinidamente até ser cancelada.</div>}
              {tipoFim==="semanas"&&(
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <input type="number" value={semanas} onChange={e=>setSemanas(e.target.value)} min="1" max="104" style={{width:70,background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:14,fontFamily:"inherit"}}/>
                  <span style={{fontSize:13,color:C.textMid}}>sessões{semanas?` · até ${fmt(addDays(data,(parseInt(semanas)||1-1)*(recorrencia==="quinzenal"?14:7)))}`:""}</span>
                </div>
              )}
              {tipoFim==="data"&&(
                <input type="date" value={dataFim} onChange={e=>setDataFim(e.target.value)} min={data} style={{background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:14,fontFamily:"inherit"}}/>
              )}
            </div>
          )}

          {/* Resumo do valor */}
          <div style={{background:C.accentLight,border:`1px solid ${C.accent}33`,borderRadius:8,padding:"10px 14px",marginBottom:8,fontSize:14,color:C.text,fontWeight:700}}>
            {resumoValor}
            {recorrencia!=="unica"&&tipoFim==="continua"&&<span style={{color:C.muted,marginLeft:8,fontWeight:500,fontSize:12}}>· Sem data fim</span>}
            {recorrencia!=="unica"&&tipoFim==="semanas"&&semanas&&<span style={{color:C.warning,marginLeft:8,fontWeight:500,fontSize:12}}>· {semanas} sessões</span>}
            {recorrencia!=="unica"&&tipoFim==="data"&&dataFim&&<span style={{color:C.warning,marginLeft:8,fontWeight:500,fontSize:12}}>· até {fmt(dataFim)}</span>}
          </div>

          <Field label="Observações (opcional)" value={notes} onChange={setNotes} placeholder="Alguma observação?"/>
        </>
      )}

      {/* PASSO 3: Profissional (só gestor) */}
      {passo===3&&isManager&&(
        <>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:13,color:C.textMid,marginBottom:10,fontWeight:600}}>Para qual profissional é esta reserva?</label>
            <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:320,overflowY:"auto"}}>
              {[...users.filter(u=>u.uid)].sort((a,b)=>(a.nome||a.email||"").localeCompare(b.nome||b.email||"","pt-BR")).map(u=>(
                <button key={u.uid} onClick={()=>setProfSel(u.uid)}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",border:`2px solid ${profSel===u.uid?C.accent:C.border}`,borderRadius:12,background:profSel===u.uid?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",textAlign:"left",width:"100%"}}>
                  <div style={{width:36,height:36,borderRadius:"50%",background:u.color||C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:14,flexShrink:0}}>
                    {(u.nome||u.email||"?").charAt(0).toUpperCase()}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:14,fontWeight:700,color:profSel===u.uid?C.accent:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.nome||u.email}</div>
                    {u.role==="manager"&&<div style={{fontSize:11,color:C.warning,fontWeight:600}}>Gestor</div>}
                  </div>
                  {profSel===u.uid&&<span style={{fontSize:18,flexShrink:0}}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Erro */}
      {erro&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:12,marginTop:8}}>{erro}</div>}

      {/* Botões de navegação */}
      <div style={{display:"flex",gap:10,justifyContent:"space-between",marginTop:12}}>
        <div>
          {passo>1&&<Btn variant="secondary" onClick={voltar} disabled={salvando||salvo}>← Voltar</Btn>}
        </div>
        {salvo&&<div style={{background:C.successLight,color:C.success,border:`1px solid ${C.success}33`,borderRadius:8,padding:"8px 12px",fontSize:13,fontWeight:700,alignSelf:"center"}}>✓ Reserva salva!{aviso&&<div style={{fontWeight:500,color:C.warning,marginTop:4}}>⚠️ {aviso}</div>}</div>}
        <div style={{display:"flex",gap:10}}>
          <Btn variant="secondary" onClick={onClose} disabled={salvando||salvo}>Cancelar</Btn>
          {passo<totalPassos
            ?<Btn onClick={avancar}>Avançar →</Btn>
            :<Btn onClick={salvar} disabled={salvando||salvo}>{salvando?"Salvando...":salvo?"✓ Salvo":"Confirmar Reserva"}</Btn>
          }
        </div>
      </div>
    </Modal>
  );
}

function GradeSemanal({reservas,users,semanaBase,onSlotClick,onBlockClick,config}){
  const salas=config.salas||[];
  const hStart=horaParaMin(config.horaInicio||"08:00");
  const hEnd=horaParaMin(config.horaFim||"21:00");
  const horas=[];
  // Sempre horas cheias: 8, 9, 10... 20
  const hStartH=Math.ceil(hStart/60);
  const hEndH=Math.floor(hEnd/60);
  for(let h=hStartH;h<hEndH;h++)horas.push(h);
  const dias=Array.from({length:7},(_,i)=>{const d=new Date(semanaBase);d.setDate(d.getDate()+i);return d.toISOString().slice(0,10);});
  const getR=(dia,h,salaId)=>reservas.filter(r=>r.date===dia&&r.sala===salaId&&horaParaMin(r.horaInicio)<=h*60&&horaParaMin(r.horaFim)>h*60);
  return(
    <div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,tableLayout:"fixed"}}>
        <thead>
          <tr>
            <th style={{width:44,borderBottom:`2px solid ${C.border}`}}></th>
            {dias.map(d=>{const isT=d===today();return<th key={d} colSpan={salas.length} style={{padding:"5px 3px",textAlign:"center",borderBottom:`2px solid ${C.border}`,color:isT?C.accent:C.textMid,fontWeight:isT?800:600}}><div>{DIAS_LABEL[diaSem(d)]}</div><div style={{fontSize:10,color:C.muted}}>{d.slice(8)}/{d.slice(5,7)}</div></th>;})}
          </tr>
          <tr>
            <th></th>
            {dias.map(d=>salas.map(s=>(<th key={d+s.id} style={{padding:"3px 2px",textAlign:"center",fontSize:10,fontWeight:700,color:s.cor,background:s.corLight,borderBottom:`1px solid ${C.border}`}}>{s.label.replace("Sala ","S")}</th>)))}
          </tr>
        </thead>
        <tbody>
          {horas.map(h=>(
            <tr key={h}>
              <td style={{padding:"2px 5px",color:C.muted,fontSize:10,textAlign:"right",verticalAlign:"top",paddingTop:4}}>{String(h).padStart(2,"0")}:00</td>
              {dias.map(d=>salas.map(sala=>{
                const rs=getR(d,h,sala.id);const r=rs[0];
                const isFirst=r&&horaParaMin(r.horaInicio)===h*60;
                const nome=r?.userName||"—";
                const corPro=r?.userColor||sala.cor;
                const corProLight=r?.userColorLight||(corPro+"22");
                return(
                  <td key={d+sala.id+h}
                    onClick={r ? ()=>onBlockClick&&onBlockClick(r) : ()=>onSlotClick(d,h,sala.id)}
                    title={r ? (r.userName + " · " + r.horaInicio + "–" + r.horaFim) : "Clique para reservar"}
                    style={{border:`1px solid ${corPro}44`,padding:0,verticalAlign:"top",height:26,
                      background:r?corPro:C.surfaceAlt,
                      cursor:r?"pointer":"cell",
                      opacity:r?.status==="cancelado"?0.4:1}}>
                    {isFirst&&(
                      <div style={{background:"rgba(0,0,0,0.18)",color:"#fff",padding:"2px 4px",fontSize:9,fontWeight:700,lineHeight:1.3,overflow:"hidden",whiteSpace:"nowrap"}}>
                        {nomeAbrev(nome)}{r.recorrencia&&r.recorrencia!=="unica"?" ↻":""}{r.modalidade==="online"?" 💻":""}
                      </div>
                    )}
                  </td>
                );
              }))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SeriesAcabando({reservas,setReservas,users,setUsers,config,carregarIntervalo}){
  const hoje=hojeLocal();const emBreve=addDays(hoje,7);
  const[pedindoTel,setPedindoTel]=useState(null);
  const[renovando,setRenovando]=useState(null);
  const plural=["Domingos","Segundas","Terças","Quartas","Quintas","Sextas","Sábados"];
  // Cada horário fixo (profissional + sala + hora + dia da semana + tipo) é uma série
  const grupos={};
  reservas.forEach(r=>{
    if(!r.date||!r.userId)return;
    if(!(r.recorrencia==="semanal"||r.recorrencia==="quinzenal"||r.recorrencia==="parceria"))return;
    const dow=new Date(r.date+"T12:00:00").getDay();
    const k=chaveSerie(r);
    const g=grupos[k]||(grupos[k]={userId:r.userId,nome:r.userName,sala:r.sala,horaInicio:r.horaInicio,horaFim:r.horaFim,dow,recorrencia:r.recorrencia,ultima:r.date});
    if(r.date>g.ultima)g.ultima=r.date;
    if(r.userName)g.nome=r.userName;
  });
  const acabando=Object.values(grupos).filter(g=>g.ultima>=hoje&&g.ultima<=emBreve).map(g=>({...g,chave:chaveSerie({userId:g.userId,sala:g.sala,horaInicio:g.horaInicio,horaFim:g.horaFim,recorrencia:g.recorrencia,date:g.ultima})}));
  if(!acabando.length)return null;
  const porPro={};
  acabando.forEach(g=>{(porPro[g.userId]||(porPro[g.userId]={userId:g.userId,nome:g.nome,itens:[]})).itens.push(g);});
  const lista=Object.values(porPro).map(p=>({...p,itens:p.itens.sort((a,b)=>a.ultima.localeCompare(b.ultima)||a.horaInicio.localeCompare(b.horaInicio))})).sort((a,b)=>a.itens[0].ultima.localeCompare(b.itens[0].ultima)||(a.nome||"").localeCompare(b.nome||"","pt-BR"));
  const salaLabel=(id)=>(config.salas||[]).find(x=>x.id===id)?.label||id;
  const usuarioDe=(id)=>users.find(x=>(x.uid||x.id)===id);
  const chaveCiclo=(p)=>p.itens[0].ultima;
  const textoItem=(g)=>`• ${DIAS_SEMANA_FALADO[g.dow]} às ${horaFalada(g.horaInicio)}${g.recorrencia==="quinzenal"?" (quinzenal)":g.recorrencia==="parceria"?" (parceria)":""}, ${salaLabel(g.sala)}: vence em ${fmt(g.ultima)}`;
  const mensagem=(p)=>{
    const nome=primeiroNome(p.nome||"");
    const clin=config?.nomeClinica||"Casa Aquarela";
    if(p.itens.length===1){const g=p.itens[0];return `Olá, ${nome}! Tudo bem?\n\nA sua reserva fixa de ${DIAS_SEMANA_FALADO[g.dow]} às ${horaFalada(g.horaInicio)} (${salaLabel(g.sala)}) na ${clin} vai vencer no dia ${fmt(g.ultima)}.\n\nVocê quer renovar essa reserva por mais 6 meses?`;}
    return `Olá, ${nome}! Tudo bem?\n\nAs suas reservas fixas na ${clin} vão vencer em breve:\n${p.itens.map(textoItem).join("\n")}\n\nVocê quer renovar essas reservas por mais 6 meses? Se quiser mudar ou encerrar alguma, é só me avisar.`;
  };
  const renovar=async(p)=>{
    setRenovando(p.userId);
    try{
      const chaves=new Set(p.itens.map(g=>g.chave));
      const res=await executarRenovacao({carregarIntervalo,setReservas,incluirFixas:true,salas:config?.salas,filtro:(k)=>chaves.has(k),titulo:`Renovar os horários que vencem de ${p.nome||"este profissional"}`});
      if(res&&res.criadas>0)alert(`✅ ${res.criadas} reserva(s) criada(s), até ${fmt(res.dataLimite)}.${res.conflitos?`\n${res.conflitos} data(s) foram puladas por conflito.`:""}`);
    }catch(e){alert("Não foi possível renovar.\n\n"+msgErro(e));}
    setRenovando(null);
  };
  const salvar=async(userId,campos)=>{
    const u=usuarioDe(userId);const docId=u?(u.uid||u.id):userId;
    await comTimeout(setDoc(doc(db,"users",docId),campos,{merge:true}));
    setUsers(prev=>prev.map(x=>(x.uid||x.id)===docId?{...x,...campos,renovacaoAvisada:campos.renovacaoAvisada?{...(x.renovacaoAvisada||{}),...campos.renovacaoAvisada}:x.renovacaoAvisada}:x));
  };
  const marcar=async(p,flag)=>{
    try{await salvar(p.userId,{renovacaoAvisada:{[chaveCiclo(p)]:flag?new Date().toISOString():null}});}
    catch(e){alert("Não foi possível salvar a marcação.\n\n"+msgErro(e));}
  };
  const quando=(p)=>usuarioDe(p.userId)?.renovacaoAvisada?.[chaveCiclo(p)]||null;
  const fmtQuando=(iso)=>{try{return new Date(iso).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}};
  const salvarTelEAbrir=async(p)=>{
    const tel=pedindoTel?.valor||"";
    if(!normalizarWhatsApp(tel)){setPedindoTel(t=>({...t,erro:"Número inválido. Use DDD + número, ex: (11) 99999-9999."}));return;}
    window.open(linkWhatsApp(tel,mensagem(p)),"_blank","noopener");
    try{await salvar(p.userId,{whatsapp:tel.trim(),renovacaoAvisada:{[chaveCiclo(p)]:new Date().toISOString()}});setPedindoTel(null);}
    catch(e){setPedindoTel(t=>({...t,erro:"O WhatsApp abriu, mas não consegui salvar o número: "+msgErro(e)}));}
  };
  const estilo={display:"inline-flex",alignItems:"center",gap:6,background:"#25D366",color:"#fff",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",textDecoration:"none",flexShrink:0};
  return(
    <div style={{background:C.warningLight,border:`1px solid ${C.warning}55`,borderRadius:12,padding:"14px 16px",marginBottom:16}}>
      <div style={{fontWeight:800,color:C.warning,fontSize:14}}>⏳ Horários fixos que vencem nos próximos 7 dias</div>
      <div style={{fontSize:12,color:C.textMid,margin:"2px 0 10px"}}>Avise pelo WhatsApp. Quando o profissional confirmar, toque em Renovar para estender por mais 6 meses (datas ocupadas por outros são puladas).</div>
      {lista.map(p=>{
        const u=usuarioDe(p.userId);const q=quando(p);
        const link=linkWhatsApp(u?.whatsapp,mensagem(p));
        return(
          <div key={p.userId} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:10,flexWrap:"wrap"}}>
              <div style={{flex:1,minWidth:180}}>
                <div style={{fontWeight:800,color:C.text,fontSize:14}}>{p.nome||"Profissional"}</div>
                {p.itens.map((g,i)=>(<div key={i} style={{fontSize:12,color:C.textMid,marginTop:2}}>{plural[g.dow]}{g.recorrencia==="quinzenal"?" (quinzenal)":g.recorrencia==="parceria"?" (parceria)":""} · {g.horaInicio}–{g.horaFim} · {salaLabel(g.sala)} · termina em <strong>{fmt(g.ultima)}</strong></div>))}
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {link
                  ?<a href={link} target="_blank" rel="noopener noreferrer" onClick={()=>marcar(p,true)} style={estilo}>💬 Avisar</a>
                  :<button onClick={()=>setPedindoTel({userId:p.userId,valor:"",erro:""})} style={{...estilo,background:C.surfaceAlt,color:C.textMid,border:`1px solid ${C.border}`}}>💬 Cadastrar WhatsApp</button>}
                <button disabled={renovando===p.userId} onClick={()=>renovar(p)} style={{...estilo,background:C.accent}}>{renovando===p.userId?"Renovando...":"🔄 Renovar"}</button>
              </div>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:8,marginTop:8,fontSize:12,color:q?C.success:C.textMid,cursor:"pointer"}}>
              <input type="checkbox" checked={!!q} onChange={e=>marcar(p,e.target.checked)} style={{width:17,height:17,accentColor:C.accent}}/>
              {q?`Aviso enviado · aberto em ${fmtQuando(q)}`:"Aviso enviado"}
            </label>
            {pedindoTel&&pedindoTel.userId===p.userId&&(
              <div style={{background:C.surfaceAlt,borderRadius:10,padding:10,marginTop:8}}>
                <div style={{fontSize:12,color:C.textMid,marginBottom:6}}>Sem WhatsApp cadastrado. Digite o número (com DDD):</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <input type="tel" inputMode="tel" placeholder="(11) 99999-9999" value={pedindoTel.valor} onChange={e=>setPedindoTel(t=>({...t,valor:e.target.value,erro:""}))} style={{flex:1,minWidth:150,background:C.white,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:14,fontFamily:"inherit"}}/>
                  <Btn small onClick={()=>salvarTelEAbrir(p)}>Salvar e abrir WhatsApp</Btn>
                  <Btn small variant="secondary" onClick={()=>setPedindoTel(null)}>Cancelar</Btn>
                </div>
                {pedindoTel.erro&&<div style={{fontSize:12,color:C.danger,marginTop:6}}>{pedindoTel.erro}</div>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


function ModalDesconto({reserva,reservas,onClose,onConfirm,isManager}){
  const[escopo,setEscopo]=useState("somente");
  const[tipo,setTipo]=useState("pct");
  const[valorDesc,setValorDesc]=useState("");
  const[justificativa,setJustificativa]=useState("");

  const temSerie=!!reserva.serieId;
  const valorOrig=Number(reserva.valor||0);

  const calcNovoValor=(v)=>{
    const n=Number(v||0);
    if(tipo==="pct") return+(valorOrig*(1-n/100)).toFixed(2);
    return Math.max(0,+(valorOrig-n).toFixed(2));
  };

  const novoValor=calcNovoValor(valorDesc);
  const economia=valorOrig-novoValor;

  return(
    <Modal title="Aplicar Desconto" onClose={onClose}>
      <div style={{background:C.surfaceAlt,borderRadius:10,padding:12,marginBottom:14}}>
        <div style={{fontSize:13,color:C.textMid}}>{reserva.userName} · {fmt(reserva.date)} · {reserva.horaInicio}–{reserva.horaFim}</div>
        <div style={{fontSize:15,fontWeight:700,color:C.text,marginTop:4}}>Valor atual: {fmtR(valorOrig)}</div>
      </div>

      {temSerie&&(
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Aplicar em:</label>
          {[
            ["somente","Somente esta reserva"],
            ["proximos","Esta e todas as seguintes da série"],
          ].map(([v,l])=>(
            <label key={v} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",border:`1px solid ${escopo===v?C.accent:C.border}`,borderRadius:8,marginBottom:6,cursor:"pointer",background:escopo===v?C.accentLight:C.white}}>
              <input type="radio" checked={escopo===v} onChange={()=>setEscopo(v)} style={{accentColor:C.accent}}/>
              <span style={{fontSize:13,color:C.text}}>{l}</span>
            </label>
          ))}
        </div>
      )}

      <div style={{marginBottom:12}}>
        <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Tipo de desconto</label>
        <div style={{display:"flex",gap:8}}>
          {[["pct","Percentual (%)"],["fixo","Valor fixo (R$)"]].map(([v,l])=>(
            <button key={v} onClick={()=>setTipo(v)}
              style={{flex:1,padding:"9px",border:`2px solid ${tipo===v?C.accent:C.border}`,borderRadius:10,background:tipo===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,color:tipo===v?C.accent:C.textMid}}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 2fr",gap:8,marginBottom:12}}>
        <div>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>{tipo==="pct"?"Desconto (%)":"Desconto (R$)"}</label>
          <input type="number" value={valorDesc} onChange={e=>setValorDesc(e.target.value)} placeholder={tipo==="pct"?"Ex: 10":"Ex: 5,00"}
            style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 11px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}/>
        </div>
        <div>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>Justificativa</label>
          <input type="text" value={justificativa} onChange={e=>setJustificativa(e.target.value)} placeholder="Ex: Desconto fidelidade"
            style={{width:"100%",background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 11px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}/>
        </div>
      </div>

      {valorDesc&&Number(valorDesc)>0&&(
        <div style={{background:C.successLight,border:`1px solid ${C.success}44`,borderRadius:10,padding:12,marginBottom:14}}>
          <div style={{fontSize:13,color:C.textMid}}>Valor original: <strong style={{textDecoration:"line-through"}}>{fmtR(valorOrig)}</strong></div>
          <div style={{fontSize:15,fontWeight:800,color:C.success}}>Novo valor: {fmtR(novoValor)}</div>
          <div style={{fontSize:12,color:C.success}}>Economia: {fmtR(economia)} {tipo==="pct"?`(${valorDesc}%)`:""}</div>
          {escopo==="proximos"&&<div style={{fontSize:12,color:C.textMid,marginTop:4}}>⚠️ Será aplicado em todas as reservas seguintes desta série.</div>}
        </div>
      )}

      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <Btn variant="secondary" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onConfirm({escopo,tipo,valorDesc,justificativa,novoValor})} disabled={!valorDesc||Number(valorDesc)<=0}>
          Aplicar desconto
        </Btn>
      </div>
    </Modal>
  );
}

function ModalAcoes({reserva,onClose,onEditar,onCancelar,onExcluir,onDesconto,onRenovar,isManager,salas}){
  const valor=Number(reserva.valor||0);
  const{pct,msg}=calcMulta(reserva);
  const cancelado=reserva.status==="cancelado";
  const temSerie=!!(reserva.serieId)||(!!reserva.recorrencia&&reserva.recorrencia!=="unica");
  const[escolhaEditar,setEscolhaEditar]=useState(false);

  if(escolhaEditar){
    return(
      <Modal title="Editar Reserva" onClose={onClose}>
        <div style={{background:C.surfaceAlt,borderRadius:10,padding:14,marginBottom:16}}>
          <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:4}}>{reserva.userName}</div>
          <div style={{fontSize:13,color:C.textMid}}>📅 {fmt(reserva.date)} · {reserva.horaInicio}–{reserva.horaFim}</div>
        </div>
        <div style={{marginBottom:8,fontSize:13,color:C.textMid,fontWeight:600}}>O que você deseja editar?</div>
        {[
          ["somente","✏️ Somente este horário","Altera apenas essa data específica. O valor e a recorrência da série não mudam."],
          ["serie","🔄 Esta e todas as seguintes","Altera o horário desta data em diante para toda a série."],
        ].map(([v,l,sub])=>(
          <button key={v} onClick={()=>onEditar(v)}
            style={{display:"flex",flexDirection:"column",alignItems:"flex-start",width:"100%",padding:"12px 14px",border:`1px solid ${C.border}`,borderRadius:10,marginBottom:10,background:C.white,cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
            <div style={{fontSize:14,fontWeight:700,color:C.accent,marginBottom:3}}>{l}</div>
            <div style={{fontSize:12,color:C.muted}}>{sub}</div>
          </button>
        ))}
        <Btn variant="ghost" full onClick={onClose}>Cancelar</Btn>
      </Modal>
    );
  }

  return(
    <Modal title="Reserva" onClose={onClose}>
      {/* Detalhes da reserva */}
      <div style={{background:C.surfaceAlt,borderRadius:10,padding:14,marginBottom:16}}>
        <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:6}}>{reserva.userName}</div>
        <div style={{fontSize:13,color:C.textMid,marginBottom:3}}>📅 {fmt(reserva.date)} · {reserva.horaInicio}–{reserva.horaFim}</div>
        <div style={{fontSize:13,color:C.textMid,marginBottom:3}}>🏢 {salas?.find(s=>s.id===reserva.sala)?.label||reserva.sala}</div>
        <div style={{fontSize:13,color:C.textMid,marginBottom:3}}>{reserva.modalidade==="online"?"💻 Online":"🏢 Presencial"}</div>
        {reserva.notes&&<div style={{fontSize:13,color:C.textMid,marginBottom:3}}>📝 {reserva.notes}</div>}
        {(()=>{
          const rec=reserva.recorrencia;
          const rotulo={semanal:"Semanal",quinzenal:"Quinzenal",parceria:"Parceria",mensal_rec:"Mensal"}[rec]||"Avulsa";
          const fixa=rotulo!=="Avulsa";
          return <div style={{fontSize:13,color:C.textMid,marginBottom:3}}>🔁 <strong style={{color:fixa?C.accent:C.text}}>{rotulo}</strong>{fixa&&reserva.semFim===false&&reserva.serieFim?` · termina em ${fmt(reserva.serieFim)}`:""}</div>;
        })()}
        <div style={{fontSize:14,fontWeight:700,color:C.text,marginTop:8}}>{valor?fmtR(valor):"A combinar"}</div>
      </div>

      {cancelado?(
        <div style={{background:C.dangerLight,border:`1px solid ${C.danger}44`,borderRadius:10,padding:12,marginBottom:16,textAlign:"center",color:C.danger,fontWeight:600}}>
          ✕ Reserva cancelada
        </div>
      ):(()=>{
        const editavel=isManager||podeEditar(reserva);
        return(
          <>
            {/* Status de antecedência */}
            <div style={{background:pct===0?C.successLight:C.dangerLight,border:`1px solid ${pct===0?C.success:C.danger}44`,borderRadius:8,padding:"12px 14px",marginBottom:14,fontSize:13}}>
              <div style={{fontWeight:700,color:pct===0?C.success:C.danger,fontSize:14,marginBottom:4}}>
                {pct===0?"✓ Fora do prazo de multa":`⚠️ Dentro do prazo de multa — ${pct}%`}
              </div>
              <div style={{color:C.textMid,fontSize:13}}>{msg}</div>
              {pct>0&&<div style={{color:C.danger,fontWeight:700,fontSize:15,marginTop:6}}>
                Se cancelar agora: {fmtR(Number(reserva.valor||0)*pct/100)}
              </div>}
            </div>

            {/* Aviso de bloqueio de edição */}
            {!editavel&&(
              <div style={{background:C.warningLight,border:`1px solid ${C.warning}44`,borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13}}>
                <div style={{fontWeight:700,color:C.warning,marginBottom:4}}>🔒 Prazo de edição vencido</div>
                <div style={{color:C.textMid}}>Esta reserva não pode mais ser editada. Só é possível cancelá-la (com incidência de multa) ou entrar em contato com o gestor.</div>
              </div>
            )}

            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {/* Cancelar — gestor sempre pode; profissional vê aviso para semanal mas gestor não */}
              {reserva.recorrencia==="semanal"&&!isManager?(
                <div style={{background:C.warningLight,border:`1px solid ${C.warning}44`,borderRadius:10,padding:"12px 14px"}}>
                  <div style={{fontWeight:700,color:C.warning,marginBottom:4,fontSize:14}}>🔒 Reserva fixa</div>
                  <div style={{fontSize:13,color:C.textMid}}>Reservas semanais funcionam como pacote. Para cancelar, entre em contato com o gestor.</div>
                </div>
              ):(
                <Btn variant="danger" full onClick={onCancelar}>
                  ✕ Cancelar reserva{reserva.serieId?" (escolher escopo)":""}
                </Btn>
              )}

              {/* Editar - só se fora do prazo ou gestor */}
              {editavel?(
                <Btn variant="secondary" full onClick={()=>temSerie?setEscolhaEditar(true):onEditar("unica")}>
                  ✏️ Editar horário / sala
                </Btn>
              ):(
                <div style={{background:C.surfaceAlt,borderRadius:8,padding:"10px 14px",textAlign:"center",fontSize:13,color:C.muted,fontStyle:"italic"}}>
                  ✏️ Prazo de edição vencido — entre em contato com o gestor
                </div>
              )}

              {/* Renovar este horário - só gestor, só reservas fixas */}
              {isManager&&onRenovar&&ehFixa(reserva)&&(
                <div>
                  <Btn variant="secondary" full onClick={onRenovar} style={{background:C.accentLight,color:C.accent,border:`1px solid ${C.accent}44`}}>
                    🔄 Renovar este horário
                  </Btn>
                  <div style={{fontSize:11,color:C.muted,textAlign:"center",marginTop:4}}>Estende só este horário deste profissional por mais 6 meses, a partir de hoje.</div>
                </div>
              )}
              {/* Desconto - só gestor */}
              {isManager&&(
                <Btn variant="secondary" full onClick={onDesconto} style={{background:C.mostardaLight,color:C.mostarda,border:`1px solid ${C.mostarda}44`}}>
                  % Aplicar desconto
                </Btn>
              )}
              {/* Excluir série - só gestor */}
              {isManager&&(
                <Btn variant="warning" full onClick={onExcluir}>
                  🗑️ Excluir{reserva.serieId?" da série":""}
                </Btn>
              )}
            </div>
          </>
        );
      })()}

      <div style={{marginTop:12}}>
        <Btn variant="ghost" full onClick={onClose}>Fechar</Btn>
      </div>
    </Modal>
  );
}

function ModalCancelamento({reserva,onClose,onConfirm}){
  const{multa,pct,msg}=calcMulta(reserva);
  const valor=Number(reserva.valor||0);
  const temSerie=!!(reserva.serieId)||(!!reserva.recorrencia&&reserva.recorrencia!=="unica");
  const[escopo,setEscopo]=useState("somente");
  const[processando,setProcessando]=useState(false);
  const confirmar=async()=>{
    if(processando)return;
    setProcessando(true);
    try{await onConfirm(multa,escopo);}
    catch(e){console.error(e);alert("Não foi possível cancelar.\n\n"+msgErro(e));setProcessando(false);}
  };

  return(
    <Modal title="Cancelar Reserva" onClose={onClose}>
      <div style={{background:C.surfaceAlt,borderRadius:10,padding:14,marginBottom:14}}>
        <div style={{fontSize:13,color:C.textMid,marginBottom:4}}>
          <strong>{fmt(reserva.date)}</strong> · {reserva.horaInicio}–{reserva.horaFim}
        </div>
        <div style={{fontSize:13,color:C.textMid}}>Valor: <strong>{fmtR(valor)}</strong></div>
      </div>

      {temSerie&&(
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>O que deseja cancelar?</label>
          {[
            ["somente","Somente este horário","Cancela apenas esta data específica"],
            ["proximos","Este e todos os seguintes","Cancela esta data e todas as futuras da série"],
          ].map(([v,l,sub])=>(
            <label key={v} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 14px",border:`1px solid ${escopo===v?C.danger:C.border}`,borderRadius:8,marginBottom:8,cursor:"pointer",background:escopo===v?C.dangerLight:C.white}}>
              <input type="radio" checked={escopo===v} onChange={()=>setEscopo(v)} style={{accentColor:C.danger,marginTop:2}}/>
              <div>
                <div style={{fontSize:14,fontWeight:600,color:C.text}}>{l}</div>
                <div style={{fontSize:12,color:C.muted}}>{sub}</div>
              </div>
            </label>
          ))}
        </div>
      )}

      <div style={{background:pct===0?C.successLight:C.dangerLight,border:`1px solid ${pct===0?C.success:C.danger}44`,borderRadius:10,padding:14,marginBottom:14}}>
        <div style={{fontWeight:700,color:pct===0?C.success:C.danger,fontSize:15,marginBottom:4}}>
          {pct===0?"✓ Cancelamento gratuito":`⚠️ Multa de ${pct}% — ${fmtR(multa)}`}
        </div>
        <div style={{fontSize:13,color:C.textMid,marginBottom:escopo==="proximos"&&multa>0?4:0}}>{msg}</div>
        {escopo==="proximos"&&multa>0&&(
          <div style={{fontSize:12,color:C.danger,marginTop:4}}>
            ⚠️ A multa será aplicada individualmente em cada reserva dentro do prazo.
          </div>
        )}
      </div>

      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <Btn variant="secondary" onClick={onClose}>Voltar</Btn>
        <Btn variant="danger" onClick={confirmar} disabled={processando}>{processando?"Cancelando...":"Confirmar Cancelamento"}</Btn>
      </div>
    </Modal>
  );
}

function AgendaView({reservas,setReservas,users,userProfile,config,isManager,carregarIntervalo,carregarReservasDoUsuario}){
  const[diaSel,setDiaSel]=useState(today());
  const[mesNav,setMesNav]=useState(new Date().getMonth());
  const[anoNav,setAnoNav]=useState(new Date().getFullYear());
  const[modalAberto,setModalAberto]=useState(false);
  const[editando,setEditando]=useState(null);
  const[escopoEdicao,setEscopoEdicao]=useState("unica");
  const[excluindo,setExcluindo]=useState(null);
  const[cancelando,setCancelando]=useState(null);
  const[acoes,setAcoes]=useState(null);
  const[desconto,setDesconto]=useState(null);
  const[slotPre,setSlotPre]=useState(null);
  const salas=config.salas||[];

  const diasNoMes=(m,a)=>new Date(a,m+1,0).getDate();
  const primeiroDia=(m,a)=>new Date(a,m,1).getDay();
  const navMes=(dir)=>{
    if(dir===-1&&mesNav===0){setMesNav(11);setAnoNav(a=>a-1);}
    else if(dir===1&&mesNav===11){setMesNav(0);setAnoNav(a=>a+1);}
    else setMesNav(m=>m+dir);
  };

  // Carrega o mês navegado se estiver fora do período já baixado
  const mesNavStr=`${anoNav}-${String(mesNav+1).padStart(2,"0")}`;
  const{carregando:carregandoMes,erroCarga:erroMes}=useIntervalo(carregarIntervalo,`${mesNavStr}-01`,`${mesNavStr}-31`);
  const diasReservados=new Set(reservas.map(r=>r.date));
  const totalDias=diasNoMes(mesNav,anoNav);
  const offset=primeiroDia(mesNav,anoNav);
  const diasLabel=["D","S","T","Q","Q","S","S"];

  const agendamentosDia=reservas.filter(r=>r.date===diaSel).sort((a,b)=>a.horaInicio.localeCompare(b.horaInicio));

  const confirmarDesconto=async({escopo,tipo,valorDesc,justificativa,novoValor})=>{
    const r=desconto;
    let ids=[r.id];
    if(escopo==="proximos"&&r.serieId){
      ids=reservas.filter(x=>x.serieId===r.serieId&&x.date>=r.date).map(x=>x.id);
    }
    for(const id of ids){
      const res=reservas.find(x=>x.id===id);
      if(!res)continue;
      const valorOrigRes=res.valorOriginal||res.valor||0;
      const novoValorRes=tipo==="pct"?+(valorOrigRes*(1-Number(valorDesc)/100)).toFixed(2):Math.max(0,+(valorOrigRes-Number(valorDesc)).toFixed(2));
      const u=cleanObj({...res,valor:novoValorRes,valorOriginal:valorOrigRes,desconto:valorDesc,tipoDesconto:tipo,justificativaDesconto:justificativa});
      await setDoc(doc(db,"reservas",id),u);
      setReservas(prev=>prev.map(x=>x.id===id?u:x));
    }
    setDesconto(null);
  };

  const abrirNovo=(date,hora,salaId)=>{
    const hNum=hora!=null?Math.floor(Number(hora)):9;
    const hh=String(hNum).padStart(2,"0")+":00";
    const hf=String(Math.min(hNum+1,21)).padStart(2,"0")+":00";
    setSlotPre({date:date||diaSel,horaInicio:hh,horaFim:hf,sala:salaId||salas[0]?.id});
    setEditando(null);setModalAberto(true);
  };

  const renovarEste=async(r)=>{
    try{
      const res=await executarRenovacao({carregarIntervalo,setReservas,incluirFixas:true,salas:config?.salas,filtro:(k)=>k===chaveSerie(r),titulo:`Renovar o horário de ${r.userName||"este profissional"}`});
      if(res&&res.criadas>0)alert(`✅ ${res.criadas} reserva(s) criada(s), até ${fmt(res.dataLimite)}.${res.conflitos?`\n${res.conflitos} data(s) foram puladas por conflito.`:""}`);
    }catch(e){alert("Não foi possível renovar.\n\n"+msgErro(e));}
  };
  const abrirEditar=(r)=>{
    if(!r)return;
    const isOwn=r.userId===userProfile.uid;
    if(isManager||isOwn) setAcoes(r);
  };

  // Aplica o desconto padrão do profissional (se houver) a uma reserva
  const aplicarDescontoPadrao=(g)=>{
    const profUser=users.find(u=>u.uid===g.userId||u.id===g.userId);
    const desc=Number(profUser?.desconto||0);
    if(desc>0){
      const novoValor=+(Number(g.valor||0)*(1-desc/100)).toFixed(2);
      return cleanObj({...g,valor:novoValor,valorOriginal:g.valor,desconto:desc,tipoDesconto:"pct",justificativaDesconto:`Desconto padrão ${desc}%`});
    }
    return cleanObj(g);
  };

  // Salva (cria ou edita). Só retorna depois que o servidor confirmou; qualquer problema vira exceção
  // com mensagem clara, mostrada pelo modal. Cada gravação é um lote atômico: tudo ou nada.
  const salvarReservas=async(geradas,isEdit,editandoSomente,opcoes={})=>{
    const hojeISO=today();
    const logHistorico=(dados)=>{setDoc(doc(db,"historico",uid()),dados).catch(e=>console.error("histórico:",e));};

    if(isEdit){
      const original=editando;
      if(!isManager&&original.userId!==userProfile.uid)throw erroNegocio("Sem permissão para editar esta reserva.");
      if(!isManager&&!podeEditar(original))throw erroNegocio("Prazo de edição vencido.");
      const novo=geradas[0];
      const recNova=novo.recorrencia||"unica";
      const recOrig=original.recorrencia||"unica";
      // Gera nova sequência quando: "esta e as seguintes" com recorrência, ou avulsa que virou recorrente
      const gerarSerie=!editandoSomente&&recNova!=="unica"&&(escopoEdicao==="serie"||(escopoEdicao==="unica"&&recOrig!==recNova));
      const apagarFuturas=gerarSerie&&escopoEdicao==="serie";
      const inicioBase=novo.date>hojeISO?novo.date:hojeISO;
      const dataFimSerie=gerarSerie
        ?(opcoes.dataFimCustom||(original.semFim===false&&original.serieFim&&original.serieFim>=novo.date?original.serieFim:addMonths(inicioBase,6)))
        :null;

      // Garante que o período envolvido está carregado antes de checar conflitos
      const todas=await carregarIntervalo(original.date<novo.date?original.date:novo.date,dataFimSerie||novo.date);

      const mesmoGrupo=(x)=>x.userId===original.userId&&x.sala===original.sala&&x.horaInicio===original.horaInicio&&x.horaFim===original.horaFim&&(x.recorrencia||"unica")===recOrig;
      const futurasAntigas=apagarFuturas
        ?todas.filter(r=>r.id!==original.id&&r.date>=original.date&&!r.pago&&(original.serieId?r.serieId===original.serieId:mesmoGrupo(r)))
        :[];
      const ignorar=[original.id,...futurasAntigas.map(r=>r.id)];

      const c=conflitoDetalhe(todas,{date:novo.date,sala:novo.sala,horaInicio:novo.horaInicio,horaFim:novo.horaFim},ignorar);
      if(c)throw erroNegocio(`Conflito: ${c.userName||"outro profissional"} já tem reserva nessa sala em ${fmt(c.date)} das ${c.horaInicio} às ${c.horaFim}.`);

      // Documento editado: parte do original (preserva pago, criadoEm etc.) e aplica as mudanças
      const valorMudou=Number(original.valor||0)!==Number(novo.valor||0);
      const mantido={...original};
      if(valorMudou)["valorOriginal","desconto","tipoDesconto","justificativaDesconto"].forEach(k=>{delete mantido[k];});
      let docEditado={...mantido,...novo,id:original.id};
      if(editandoSomente){
        docEditado.serieId=original.serieId||null;docEditado.serieInicio=original.serieInicio||null;docEditado.serieFim=original.serieFim||null;
        if(original.semFim!==undefined)docEditado.semFim=original.semFim;
        docEditado.excecao=true;
      } else if(gerarSerie){
        docEditado.serieId=uid();docEditado.serieInicio=novo.date;docEditado.serieFim=dataFimSerie;
        docEditado.semFim=!opcoes.dataFimCustom&&original.semFim!==false;
        delete docEditado.excecao;
      } else {
        // edição sem nova série: mantém o vínculo que a reserva já tinha
        docEditado.serieId=original.serieId||null;docEditado.serieInicio=original.serieInicio||null;docEditado.serieFim=original.serieFim||null;
        if(original.semFim!==undefined)docEditado.semFim=original.semFim;
        if(original.excecao!==undefined)docEditado.excecao=original.excecao;else delete docEditado.excecao;
      }
      if(valorMudou)docEditado=aplicarDescontoPadrao(docEditado);else docEditado=cleanObj(docEditado);

      // Novas ocorrências da série (a partir da data editada)
      const novas=[];let puladas=0;
      if(gerarSerie){
        const intervalo=recNova==="quinzenal"?14:recNova==="mensal_rec"?null:7;
        let d=intervalo?addDays(novo.date,intervalo):addMonths(novo.date,1);
        let guarda=0;
        while(d<=dataFimSerie&&guarda<500){
          guarda++;
          const ok=diaPermitido(d,novo.horaInicio).ok&&!conflito(todas,{date:d,sala:novo.sala,horaInicio:novo.horaInicio,horaFim:novo.horaFim},ignorar);
          if(ok){
            const {pago:_p,excecao:_e,...resto}=docEditado;
            novas.push(cleanObj({...resto,id:uid(),date:d}));
          } else puladas++;
          d=intervalo?addDays(d,intervalo):addMonths(d,1);
        }
      }

      const ops=[
        {tipo:"set",id:docEditado.id,data:docEditado},
        ...futurasAntigas.map(r=>({tipo:"delete",id:r.id})),
        ...novas.map(n=>({tipo:"set",id:n.id,data:n})),
      ];
      await gravarLote(ops);
      const sai=new Set(futurasAntigas.map(r=>r.id));
      setReservas(prev=>[...prev.filter(r=>r.id!==docEditado.id&&!sai.has(r.id)),docEditado,...novas]);

      logHistorico({tipo:"edicao",reservaId:String(original.id||""),userId:String(userProfile.uid||""),userName:String(userProfile.nome||userProfile.email||""),mudancas:[original.date!==novo.date?"data":"",original.horaInicio!==novo.horaInicio||original.horaFim!==novo.horaFim?"horario":"",original.sala!==novo.sala?"sala":"",original.modalidade!==novo.modalidade?"modalidade":"",recOrig!==recNova?"recorrencia":"",editandoSomente?"pontual":""].filter(Boolean).join(","),antesDate:String(original.date||""),antesInicio:String(original.horaInicio||""),antesFim:String(original.horaFim||""),antesSala:String(original.sala||""),antesModalidade:String(original.modalidade||"presencial"),antesRecorrencia:recOrig,depoisDate:String(novo.date||""),depoisInicio:String(novo.horaInicio||""),depoisFim:String(novo.horaFim||""),depoisSala:String(novo.sala||""),depoisModalidade:String(novo.modalidade||"presencial"),depoisRecorrencia:recNova,editadoEm:new Date().toISOString()});
      return{aviso:puladas>0?`${puladas} data(s) da série ficaram de fora por conflito ou dia sem atendimento.`:""};
    }

    // ── Nova reserva ──
    const recorrenciaGerada=geradas[0]?.recorrencia||"unica";
    const ehSerie=recorrenciaGerada!=="unica";
    const todas=await carregarIntervalo(geradas[0].date,geradas[geradas.length-1].date);

    if(ehSerie){
      // Verifica TODOS os horários antes de criar qualquer um
      const datasConflito=geradas.filter(g=>{
        if(!diaPermitido(g.date,g.horaInicio).ok)return false;
        return conflito(todas,{date:g.date,sala:g.sala,horaInicio:g.horaInicio,horaFim:g.horaFim},[]);
      }).map(g=>fmt(g.date));
      if(datasConflito.length>0){
        const tipoLabel=recorrenciaGerada==="semanal"?"semanal":recorrenciaGerada==="parceria"?"de parceria":"quinzenal";
        throw erroNegocio(`Não é possível fazer esta reserva ${tipoLabel} pois o horário já está ocupado em ${datasConflito.length} data(s): ${datasConflito.slice(0,3).join(", ")}${datasConflito.length>3?` e mais ${datasConflito.length-3}...`:""}. Verifique a agenda ou use reserva avulsa nas datas disponíveis.`);
      }
    }
    const geradasValidas=geradas
      .filter(g=>diaPermitido(g.date,g.horaInicio).ok&&(ehSerie||!conflito(todas,{date:g.date,sala:g.sala,horaInicio:g.horaInicio,horaFim:g.horaFim},[])))
      .map(g=>aplicarDescontoPadrao(g));
    if(geradasValidas.length===0)throw erroNegocio("Nenhum horário disponível para criar a reserva. Verifique se o horário já está ocupado ou se é um dia sem atendimento.");

    await gravarLote(geradasValidas.map(g=>({tipo:"set",id:g.id,data:g})));
    setReservas(prev=>[...prev,...geradasValidas]);
    logHistorico({tipo:"criacao",userId:String(userProfile.uid||""),userName:String(userProfile.nome||userProfile.email||""),date:String(geradas[0].date||""),horaInicio:String(geradas[0].horaInicio||""),horaFim:String(geradas[0].horaFim||""),sala:String(geradas[0].sala||""),modo:String(geradas[0].modo||"avulsa"),recorrencia:recorrenciaGerada,recorrenciaLabel:recorrenciaGerada==="semanal"?"Semanalmente":recorrenciaGerada==="quinzenal"?"Quinzenalmente":"Avulsa",totalGeradas:Number(geradas.length||1),criadoEm:new Date().toISOString()});
    return{aviso:""};
  };

  const confirmarExcluir=async(opcao)=>{
    const r=excluindo;let ids=[];
    // 'Todas' precisa do histórico completo do profissional; 'próximas' precisa do período à frente
    const fonte=opcao==='somente'?reservas:(opcao==='todos'?await carregarReservasDoUsuario(r.userId):await carregarIntervalo(r.date,addMonths(r.date>today()?r.date:today(),7)));
    // Função auxiliar para encontrar reservas da mesma série por padrão (sem serieId)
    const mesmoGrupo=(x)=>x.userId===r.userId&&x.sala===r.sala&&x.horaInicio===r.horaInicio&&x.horaFim===r.horaFim;
    if(opcao==="somente"){
      // Reserva única: só apaga se não estiver paga
      if(r.pago){alert("Esta reserva já foi paga e não pode ser excluída.");setExcluindo(null);return;}
      ids=[r.id];
    } else if(opcao==="proximos"){
      if(r.serieId){
        ids=fonte.filter(x=>x.serieId===r.serieId&&x.date>=r.date&&!x.pago).map(x=>x.id);
      } else {
        ids=fonte.filter(x=>mesmoGrupo(x)&&x.date>=r.date&&!x.pago).map(x=>x.id);
      }
      // Garantir que a própria reserva está incluída (mesmo se pago=true por engano)
      if(!ids.includes(r.id)&&!r.pago)ids=[r.id,...ids];
      if(ids.length===0){alert("Nenhuma reserva encontrada para excluir. Verifique se já foram todas excluídas ou pagas.");setExcluindo(null);return;}
    } else {
      // "Apagar todas": NUNCA apaga reservas pagas — histórico financeiro é protegido
      if(r.serieId){
        ids=fonte.filter(x=>x.serieId===r.serieId&&!x.pago).map(x=>x.id);
      } else {
        ids=fonte.filter(x=>mesmoGrupo(x)&&!x.pago).map(x=>x.id);
      }
      const pagas=fonte.filter(x=>(r.serieId?x.serieId===r.serieId:mesmoGrupo(x))&&x.pago).length;
      if(pagas>0)alert(`${pagas} reserva(s) já paga(s) foram mantidas no histórico financeiro.`);
      if(ids.length===0){alert("Nenhuma reserva encontrada para excluir. As reservas desta série podem já ter sido excluídas ou todas estão pagas.");setExcluindo(null);return;}
    }
    if(ids.length===0){alert("Nenhuma reserva encontrada para excluir.");setExcluindo(null);return;}
    // Lote atômico: só conclui quando o servidor confirma (ou falha com mensagem clara)
    await gravarLote(ids.map(id=>({tipo:"delete",id})));
    setReservas(prev=>prev.filter(r=>!ids.includes(r.id)));
    setExcluindo(null);
  };

  const confirmarCancelamento=async(multa,escopo="somente")=>{
    const r=cancelando;
    let paraCancel=[r];
    if(escopo==="proximos"){
      const fonte=await carregarIntervalo(r.date,addMonths(r.date>today()?r.date:today(),7));
      paraCancel=r.serieId
        ?fonte.filter(x=>x.serieId===r.serieId&&x.date>=r.date)
        :fonte.filter(x=>x.userId===r.userId&&x.sala===r.sala&&x.horaInicio===r.horaInicio&&x.horaFim===r.horaFim&&x.date>=r.date);
    }
    // Lotes atômicos (cada reserva gera até 3 gravações): só conclui quando o servidor confirma
    for(let i=0;i<paraCancel.length;i+=100){
      const batch=writeBatch(db);
      paraCancel.slice(i,i+100).forEach(res=>{
        const multaRes=escopo==="proximos"?calcMulta(res).multa:multa;
        batch.set(doc(db,"historico",uid()),cleanObj({tipo:"cancelamento",reservaId:res.id,userId:res.userId,userName:res.userName,sala:res.sala,date:res.date,horaInicio:res.horaInicio,horaFim:res.horaFim,valor:res.valor||0,multa:multaRes||0,canceladoEm:new Date().toISOString(),escopo}));
        batch.delete(doc(db,"reservas",res.id));
        if(multaRes>0)batch.set(doc(db,"lancamentos",uid()),cleanObj({userId:res.userId,userName:res.userName,tipo:"multa_cancelamento",valor:multaRes,pago:false,date:res.date,horaInicio:res.horaInicio,horaFim:res.horaFim,sala:res.sala,modoOriginal:res.modo,descricao:`Multa de cancelamento - ${fmt(res.date)} ${res.horaInicio}–${res.horaFim}`,criadoEm:new Date().toISOString()}));
      });
      await comTimeout(batch.commit());
    }
    const idsCancelados=paraCancel.map(x=>x.id);
    setReservas(prev=>prev.filter(x=>!idsCancelados.includes(x.id)));
    setCancelando(null);
  };

  // Grade por sala do dia selecionado
  const hStart=Math.ceil(horaParaMin(config.horaInicio||"08:00")/60);
  const hEnd=Math.floor(horaParaMin(config.horaFim||"21:00")/60);
  const getDiaHEnd=(dateStr)=>{
    const diaSem=new Date(dateStr+"T12:00:00").getDay();
    if(diaSem===6) return Math.min(hEnd,16); // sábado até 16h
    return hEnd;
  };
  const horasGrade=Array.from({length:getDiaHEnd(diaSel)-hStart},(_,i)=>hStart+i);
  const getSlot=(h,salaId)=>reservas.find(r=>r.date===diaSel&&r.sala===salaId&&horaParaMin(r.horaInicio)<=h*60&&horaParaMin(r.horaFim)>h*60);
  const modoLabel={avulsa:"Hora Avulsa",periodo:"Período",mensal:"Mensal"};

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{margin:0,color:C.text,fontSize:20,fontWeight:800}}>Agenda</h2>
        <Btn small onClick={()=>abrirNovo()}>+ Reservar</Btn>
      </div>

      {/* Calendário compacto */}
      <Card style={{padding:12,marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <button onClick={()=>navMes(-1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,color:C.accent,fontWeight:700,padding:"4px 8px"}}>‹</button>
          <span style={{fontWeight:700,color:C.text,fontSize:14}}>{MONTH_FULL[mesNav]} {anoNav}{carregandoMes&&<span style={{fontWeight:400,color:C.muted,fontSize:11,marginLeft:6}}>carregando...</span>}</span>
          <button onClick={()=>navMes(1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,color:C.accent,fontWeight:700,padding:"4px 8px"}}>›</button>
        </div>
        {erroMes&&<div style={{background:C.dangerLight,color:C.danger,borderRadius:8,padding:"6px 10px",fontSize:12,marginBottom:6}}>{erroMes}</div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:4}}>
          {diasLabel.map((d,i)=><div key={i} style={{textAlign:"center",fontSize:10,color:C.muted,fontWeight:600,padding:"2px 0"}}>{d}</div>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1}}>
          {Array.from({length:offset}).map((_,i)=><div key={"e"+i}/>)}
          {Array.from({length:totalDias}).map((_,i)=>{
            const d=i+1;
            const dateStr=`${anoNav}-${String(mesNav+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
            const isHoje=dateStr===today();
            const isSel=dateStr===diaSel;
            const temRes=diasReservados.has(dateStr);
            return(
              <button key={d} onClick={()=>setDiaSel(dateStr)}
                style={{aspectRatio:"1",border:"none",borderRadius:"50%",cursor:"pointer",fontSize:12,fontWeight:isSel||isHoje?700:400,background:isSel?C.accent:isHoje?C.accentLight:"transparent",color:isSel?"#fff":isHoje?C.accent:C.text,position:"relative",display:"flex",alignItems:"center",justifyContent:"center",minWidth:0}}>
                {d}
                {temRes&&!isSel&&<div style={{position:"absolute",bottom:1,left:"50%",transform:"translateX(-50%)",width:3,height:3,borderRadius:"50%",background:C.success}}/>}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Título do dia */}
      <div style={{marginBottom:10}}>
        <div style={{fontWeight:700,color:C.text,fontSize:15,display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
          📅 {fmt(diaSel)}
          {diaSel===today()&&<Badge label="Hoje" bg={C.accentLight} color={C.accent}/>}
          {new Date(diaSel+"T12:00:00").getDay()===0&&<Badge label="Fechado" bg={C.dangerLight} color={C.danger}/>}
          {new Date(diaSel+"T12:00:00").getDay()===6&&<Badge label="Sáb · até 16h" bg={C.warningLight} color={C.warning}/>}
        </div>
        {new Date(diaSel+"T12:00:00").getDay()===0&&(
          <div style={{background:C.dangerLight,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,color:C.danger,fontWeight:600}}>
            🚫 Domingos não há atendimento na Casa Aquarela.
          </div>
        )}
      </div>

      {/* Grade por sala - principal */}
      <Card style={{padding:0,overflow:"hidden",marginBottom:12}}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead>
              <tr>
                <th style={{width:44,padding:"8px 4px",borderBottom:`2px solid ${C.border}`,color:C.muted,fontSize:10,fontWeight:600}}>Hora</th>
                {salas.map(s=>(
                  <th key={s.id} style={{padding:"8px 4px",borderBottom:`2px solid ${C.border}`,textAlign:"center",fontWeight:700,color:s.cor,background:s.corLight,fontSize:12}}>
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {horasGrade.map(h=>(
                <tr key={h} style={{height:44}}>
                  <td style={{padding:"2px 4px",color:C.muted,fontSize:10,textAlign:"right",verticalAlign:"middle",borderRight:`1px solid ${C.border}`,background:C.white}}>
                    {String(h).padStart(2,"0")}:00
                  </td>
                  {salas.map(sala=>{
                    const r=getSlot(h,sala.id);
                    const isFirst=r&&horaParaMin(r.horaInicio)===h*60;
                    const corPro=r?.userColor||sala.cor;
                    const isOwn=r?.userId===userProfile.uid;
                    const bloqueado=!diaPermitido(diaSel,String(h).padStart(2,"0")+":00").ok;
                    return(
                      <td key={sala.id+h}
                        onClick={r?(isManager||isOwn?()=>abrirEditar(r):undefined):(!bloqueado&&!sala.bloqueada?()=>abrirNovo(diaSel,h,sala.id):sala.bloqueada?()=>alert("🚧 A Sala 3 está temporariamente bloqueada para novas reservas.\n\nEsta sala encontra-se em processo de reforma e modificações. Por favor, aguarde novas orientações da gestão da Casa Aquarela."):undefined)}
                        style={{border:`1px solid ${r?corPro+"55":C.border}`,padding:0,verticalAlign:"top",background:r?corPro+"22":bloqueado||sala.bloqueada?"#f0f0f0":C.white,cursor:r?(isManager||isOwn?"pointer":"default"):(bloqueado||sala.bloqueada?"not-allowed":"pointer"),position:"relative",opacity:bloqueado?0.5:sala.bloqueada?0.6:1}}>
                        {r&&<div style={{position:"absolute",top:0,left:0,bottom:0,width:4,background:corPro}}/>}
                        {isFirst&&(
                          <div style={{paddingLeft:8,paddingTop:3,fontSize:9,fontWeight:700,color:corPro,lineHeight:1.3,overflow:"hidden"}}>
                            {nomeAbrev(r.userName||"")}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Legenda */}
        <div style={{display:"flex",gap:12,padding:"8px 12px",flexWrap:"wrap",borderTop:`1px solid ${C.border}`}}>
          {salas.map(s=>(<div key={s.id} style={{display:"flex",gap:4,alignItems:"center"}}><div style={{width:10,height:10,borderRadius:2,background:s.cor}}/><span style={{fontSize:10,color:C.textMid}}>{s.label}</span></div>))}
          <div style={{display:"flex",gap:4,alignItems:"center"}}><div style={{width:10,height:10,borderRadius:2,background:C.border}}/><span style={{fontSize:10,color:C.muted}}>Livre — toque para reservar</span></div>
          {salas.some(s=>s.bloqueada)&&<div style={{display:"flex",gap:4,alignItems:"center"}}><div style={{width:10,height:10,borderRadius:2,background:"#f0f0f0",border:"1px solid #ccc"}}/><span style={{fontSize:10,color:C.muted}}>🚧 Em reforma</span></div>}
        </div>
      </Card>

      {/* GESTOR: lista de agendamentos do dia */}
      {isManager&&agendamentosDia.length>0&&(
        <Card style={{marginBottom:12,padding:12}}>
          <div style={{fontWeight:700,color:C.text,fontSize:13,marginBottom:8}}>Agendamentos ({agendamentosDia.length})</div>
          {agendamentosDia.map(r=>{
            const sala=salas.find(s=>s.id===r.sala);
            return(
              <div key={r.id} onClick={()=>abrirEditar(r)}
                style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${C.border}`,cursor:"pointer"}}>
                <div style={{width:3,height:36,background:sala?.cor||C.accent,borderRadius:2,flexShrink:0}}/>
                <div style={{fontWeight:700,fontSize:12,color:C.muted,minWidth:42}}>{r.horaInicio}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nomeAbrev(r.userName||"")}</div>
                  <div style={{fontSize:11,color:C.muted}}>{sala?.label} · {r.horaInicio}–{r.horaFim}</div>
                </div>
                <Badge label={r.pago?"✓ Pago":"Pendente"} bg={r.pago?C.successLight:C.warningLight} color={r.pago?C.success:C.warning}/>
              </div>
            );
          })}
        </Card>
      )}
      {isManager&&agendamentosDia.length===0&&(
        <div style={{textAlign:"center",padding:"12px 0",color:C.muted,fontSize:13,marginBottom:12}}>Nenhum agendamento neste dia</div>
      )}

      {modalAberto&&editando&&<ModalReserva onClose={()=>{setModalAberto(false);setEditando(null);setEscopoEdicao("unica");}} onSave={salvarReservas} reservas={reservas} config={config} userProfile={userProfile} editando={editando} inicial={null} users={users} isManager={isManager} escopoEdicao={escopoEdicao}/>}
      {modalAberto&&!editando&&<ModalReserva onClose={()=>{setModalAberto(false);setSlotPre(null);}} onSave={salvarReservas} reservas={reservas} config={config} userProfile={userProfile} editando={null} inicial={slotPre} users={users} isManager={isManager}/>}
      {excluindo&&<ModalExcluir reserva={excluindo} onClose={()=>setExcluindo(null)} onConfirm={confirmarExcluir}/>}
      {cancelando&&<ModalCancelamento reserva={cancelando} onClose={()=>setCancelando(null)} onConfirm={confirmarCancelamento}/>}
      {acoes&&<ModalAcoes reserva={acoes} salas={salas} isManager={isManager}
        onClose={()=>setAcoes(null)}
        onCancelar={()=>{setCancelando(acoes);setAcoes(null);}}
        onEditar={(escopo)=>{setEscopoEdicao(escopo||"unica");setEditando(acoes);setSlotPre(null);setModalAberto(true);setAcoes(null);}}
        onExcluir={()=>{setExcluindo(acoes);setAcoes(null);}}
        onDesconto={()=>{setDesconto(acoes);setAcoes(null);}}
        onRenovar={()=>{const r=acoes;setAcoes(null);renovarEste(r);}}
      />}
      {desconto&&<ModalDesconto reserva={desconto} reservas={reservas} onClose={()=>setDesconto(null)} onConfirm={confirmarDesconto} isManager={isManager}/>}
    </div>
  );
}


function PendenciasView({userProfile,reservas,lancamentos,config}){
  const salas=config.salas||[];
  const[mes,setMes]=useState(new Date().getMonth());
  const[ano,setAno]=useState(new Date().getFullYear());

  const minhas=reservas.filter(r=>r.userId===userProfile.uid).sort((a,b)=>b.date.localeCompare(a.date));
  const lancamentosMeus=lancamentos.filter(l=>l.userId===userProfile.uid);

  const mesStr=`${ano}-${String(mes+1).padStart(2,"0")}`;
  const vencimento=vencimentoMes(mesStr);
  const navMes=(dir)=>{
    if(dir===-1&&mes===0){setMes(11);setAno(a=>a-1);}
    else if(dir===1&&mes===11){setMes(0);setAno(a=>a+1);}
    else setMes(m=>m+dir);
  };

  const modoLabel={avulsa:"Hora Avulsa",periodo:"Período",mensal:"Mensal"};
  const reservasMes=minhas.filter(r=>r.date?.slice(0,7)===mesStr);
  const multasMes=lancamentosMeus.filter(l=>(l.date?.slice(0,7)===mesStr)||(l.criadoEm?.slice(0,7)===mesStr));
  const cobMes=calcCobrancaUsuario(userProfile.uid,mesStr,reservas,lancamentos,config);
  const pendenteReservas=cobMes.pendenteReservas;
  const pendenteMultas=cobMes.pendenteMultas;
  const totalPendente=cobMes.pendente;
  const tudoPago=totalPendente===0&&(cobMes.reservas.length>0||cobMes.multas.length>0);

  return(
    <div>
      <h2 style={{margin:"0 0 20px",color:C.text,fontSize:22,fontWeight:800}}>Minhas Pendências</h2>

      {/* Navegação por mês */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 20px"}}>
        <button onClick={()=>navMes(-1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>←</button>
        <div style={{textAlign:"center"}}>
          <div style={{fontWeight:800,color:C.text,fontSize:17}}>{MONTH_FULL[mes]} {ano}</div>
          <div style={{fontSize:12,color:C.muted,marginTop:2}}>Vencimento: <strong>{fmt(vencimento)}</strong></div>
        </div>
        <button onClick={()=>navMes(1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>→</button>
      </div>

      {/* Totais */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
        <div style={{background:tudoPago?C.successLight:totalPendente>0?C.dangerLight:C.surfaceAlt,border:`1px solid ${tudoPago?C.success:totalPendente>0?C.danger:C.border}33`,borderRadius:12,padding:16}}>
          <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4}}>Total a pagar</div>
          <div style={{fontSize:24,fontWeight:800,color:tudoPago?C.success:totalPendente>0?C.danger:C.muted}}>{fmtR(totalPendente)}</div>
          {tudoPago&&<div style={{fontSize:12,color:C.success,marginTop:2}}>✓ Tudo quitado!</div>}
        </div>
        <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:16}}>
          <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Composição</div>
          <div style={{fontSize:13,color:C.textMid}}>Reservas: <strong style={{color:C.text}}>{fmtR(pendenteReservas)}</strong></div>
          {pendenteMultas>0&&<div style={{fontSize:13,color:C.textMid,marginTop:3}}>Multas: <strong style={{color:C.danger}}>{fmtR(pendenteMultas)}</strong></div>}
          {pendenteMultas===0&&<div style={{fontSize:12,color:C.muted,marginTop:3}}>Sem multas este mês</div>}
        </div>
      </div>

      {/* Multas do mês */}
      {multasMes.length>0&&(
        <Card style={{marginBottom:16,border:`1px solid ${C.danger}33`}}>
          <h3 style={{margin:"0 0 14px",color:C.danger,fontSize:15,fontWeight:700}}>⚠️ Multas — {MONTH_FULL[mes]}</h3>
          {multasMes.map(l=>(
            <div key={l.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:C.text}}>{l.descricao}</div>
                {l.justificativa&&<div style={{fontSize:11,color:C.muted,fontStyle:"italic"}}>📝 {l.justificativa}</div>}
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:14,fontWeight:800,color:l.valor===0?C.muted:C.danger}}>{l.valor===0?"Dispensada":fmtR(l.valor)}</div>
                <Badge label={l.pago||l.valor===0?"✓ Quitada":"Pendente"} bg={l.pago||l.valor===0?C.successLight:C.dangerLight} color={l.pago||l.valor===0?C.success:C.danger}/>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Reservas do mês */}
      <Card>
        <h3 style={{margin:"0 0 14px",color:C.text,fontSize:15,fontWeight:700}}>📅 Reservas — {MONTH_FULL[mes]}</h3>
        {reservasMes.length===0&&<p style={{color:C.muted,margin:0,fontSize:14}}>Nenhuma reserva neste mês.</p>}
        {reservasMes.map(r=>(<div key={r.id} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderBottom:`1px solid ${C.border}`}}>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600,color:C.text}}>{fmt(r.date)} · {r.horaInicio}–{r.horaFim}</div>
            <div style={{display:"flex",gap:5,marginTop:4,flexWrap:"wrap"}}>
              <SalaTag salaId={r.sala} salas={salas}/>
              <Badge label={modoLabel[r.modo]||r.modo} bg={C.accentLight} color={C.accent}/>
              {r.recorrencia&&r.recorrencia!=="unica"&&<Badge label="↻ Recorrente" bg={C.fixoLight} color={C.fixo}/>}
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:15,fontWeight:800,color:C.text}}>{r.valor?fmtR(r.valor):"A combinar"}</div>
            <Badge label={r.pago?"✓ Pago":"Pendente"} bg={r.pago?C.successLight:C.warningLight} color={r.pago?C.success:C.warning}/>
          </div>
        </div>))}
      </Card>
    </div>
  );
}


function InicioProView({userProfile,reservas,lancamentos,config,irParaAgenda,irParaPendencias}){
  const salas=config.salas||[];
  const hoje=hojeLocal();
  const mesAtual=hoje.slice(0,7);
  const mesPrev=mesAnterior(mesAtual,1);
  const calc=(m)=>calcCobrancaUsuario(userProfile.uid,m,reservas,lancamentos,config);
  const prev=calc(mesPrev);
  const atual=calc(mesAtual);
  const antigos=[2,3,4,5,6].map(n=>mesAnterior(mesAtual,n)).map(m=>({m,c:calc(m)})).filter(x=>x.c.pendente>0);
  const{chave,titular}=pixInfo(config);
  const[copiado,setCopiado]=useState(false);
  const copiar=async()=>{
    const ok=await copiarTexto(chave);
    if(ok){setCopiado(true);setTimeout(()=>setCopiado(false),2500);}
    else alert("Não consegui copiar automaticamente. A chave Pix é: "+chave);
  };
  const diasSem=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const fim7=addDays(hoje,6);
  const proximas=reservas
    .filter(r=>r.userId===userProfile.uid&&r.date&&r.date>=hoje&&r.date<=fim7&&r.status!=="cancelado")
    .sort((a,b)=>a.date.localeCompare(b.date)||(a.horaInicio||"").localeCompare(b.horaInicio||""));

  const cartaoMes=(mesStr,c,titulo,emAndamento)=>{
    const venc=vencimentoMes(mesStr);
    const vencido=hoje>venc;
    const temMov=c.reservas.length>0||c.multas.length>0;
    if(!temMov)return(
      <div style={{background:C.surfaceAlt,borderRadius:12,padding:14,marginBottom:12}}>
        <div style={{fontSize:13,fontWeight:700,color:C.textMid}}>{titulo}</div>
        <div style={{fontSize:13,color:C.muted,marginTop:2}}>Sem reservas neste mês.</div>
      </div>
    );
    const quitado=c.pendente<=0;
    const cor=quitado?C.success:(vencido&&!emAndamento)?C.danger:C.warning;
    const fundo=quitado?C.successLight:(vencido&&!emAndamento)?C.dangerLight:C.warningLight;
    return(
      <div style={{background:fundo,border:`1px solid ${cor}33`,borderRadius:12,padding:16,marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,flexWrap:"wrap"}}>
          <div style={{fontSize:13,fontWeight:700,color:C.textMid}}>{titulo}</div>
          {quitado
            ?<Badge label="✓ Quitado" bg={C.successLight} color={C.success}/>
            :<Badge label={vencido&&!emAndamento?`Venceu em ${fmt(venc)}`:`Vence em ${fmt(venc)}`} bg={C.white} color={cor}/>}
        </div>
        <div style={{fontSize:26,fontWeight:800,color:cor,marginTop:6}}>{quitado?fmtR(c.valorFinal):fmtR(c.pendente)}</div>
        <div style={{fontSize:12,color:C.textMid,marginTop:2}}>
          {quitado?"Total do mês, já pago.":emAndamento?"A pagar (mês em andamento, pode mudar até o fechamento).":"Você deve este valor."}
          {c.faixaAtingida&&<> Inclui {c.descontoVolumePct}% de desconto por volume.</>}
          {c.totalMul>0&&<> Inclui multas de {fmtR(c.totalMul)}.</>}
        </div>
      </div>
    );
  };

  return(
    <div>
      <h2 style={{margin:"0 0 4px",color:C.text,fontSize:22,fontWeight:800}}>Olá, {primeiroNome(userProfile.nome||userProfile.email||"")}!</h2>
      <div style={{fontSize:13,color:C.muted,marginBottom:16}}>Resumo das suas reservas e pagamentos.</div>

      {antigos.length>0&&(
        <div style={{background:C.dangerLight,border:`1px solid ${C.danger}44`,borderRadius:12,padding:"12px 16px",marginBottom:12}}>
          <div style={{fontWeight:700,color:C.danger,fontSize:13,marginBottom:4}}>⚠️ Meses anteriores em aberto</div>
          {antigos.map(x=>(<div key={x.m} style={{fontSize:13,color:C.textMid}}>{nomeMesAno(x.m)}: <strong style={{color:C.danger}}>{fmtR(x.c.pendente)}</strong> pendente</div>))}
        </div>
      )}

      {cartaoMes(mesPrev,prev,`Fechamento de ${nomeMesAno(mesPrev)}`,false)}
      {cartaoMes(mesAtual,atual,`${nomeMesAno(mesAtual)} · em andamento`,true)}

      {/* Pix */}
      {chave&&(
        <Card style={{marginBottom:12,padding:16}}>
          <div style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:8}}>💳 Pagamento por Pix</div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <div style={{flex:1,minWidth:180,background:C.surfaceAlt,borderRadius:8,padding:"10px 12px",fontSize:14,fontWeight:700,color:C.text,wordBreak:"break-all"}}>{chave}</div>
            <Btn onClick={copiar}>{copiado?"✓ Copiado!":"Copiar Pix"}</Btn>
          </div>
          {titular&&<div style={{fontSize:12,color:C.textMid,marginTop:8}}>Antes de confirmar, confira se aparece o nome <strong>{titular}</strong>.</div>}
        </Card>
      )}

      {/* Próximos 7 dias */}
      <Card style={{padding:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginBottom:10,flexWrap:"wrap"}}>
          <div style={{fontSize:13,fontWeight:700,color:C.text}}>📅 Suas reservas nos próximos 7 dias</div>
          <Btn small variant="secondary" onClick={irParaAgenda}>+ Reservar</Btn>
        </div>
        {proximas.length===0
          ?<div style={{fontSize:13,color:C.muted}}>Nenhuma reserva nos próximos 7 dias.</div>
          :<div>
            <div style={{display:"grid",gridTemplateColumns:"1.1fr 1fr 1fr",gap:8,fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:"0.05em",paddingBottom:6,borderBottom:`1px solid ${C.border}`}}>
              <div>Dia</div><div>Horário</div><div>Sala</div>
            </div>
            {proximas.map(r=>{
              const d=new Date(r.date+"T12:00:00");
              const sala=salas.find(x=>x.id===r.sala);
              return(
                <div key={r.id} style={{display:"grid",gridTemplateColumns:"1.1fr 1fr 1fr",gap:8,alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${C.border}`,fontSize:13,color:C.text}}>
                  <div style={{fontWeight:700}}>{diasSem[d.getDay()]} {String(d.getDate()).padStart(2,"0")}/{String(d.getMonth()+1).padStart(2,"0")}{r.date===hoje&&<span style={{color:C.accent,fontSize:11,marginLeft:6}}>hoje</span>}</div>
                  <div>{r.horaInicio}–{r.horaFim}</div>
                  <div><SalaTag salaId={r.sala} salas={salas}/>{!sala&&r.sala}</div>
                </div>
              );
            })}
          </div>}
      </Card>

      <div style={{textAlign:"center",marginTop:14}}>
        <button onClick={irParaPendencias} style={{background:"none",border:"none",color:C.accent,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",textDecoration:"underline"}}>Ver detalhes de cada mês em Pendências</button>
      </div>
    </div>
  );
}


function DashboardView({reservas,setReservas,lancamentos,users,setUsers,config,carregarIntervalo}){
  const salas=config.salas||[];
  const hojeStr=today();
  const mes=hojeStr.slice(0,7);
  const agora=new Date();
  const horaAgora=`${String(agora.getHours()).padStart(2,"0")}:${String(agora.getMinutes()).padStart(2,"0")}`;

  // Reservas do mês
  const mesRes=reservas.filter(r=>r.date?.slice(0,7)===mes||(r.modo==="mensal"&&r.mesMensal===mes));
  const totalValor=mesRes.reduce((s,r)=>s+Number(r.valor||0),0);

  // Reservas de hoje ordenadas
  const hojRes=reservas.filter(r=>r.date===hojeStr).sort((a,b)=>a.horaInicio.localeCompare(b.horaInicio));

  // Agora na clínica: reservas cujo horário engloba o momento atual
  const agoraClinica=hojRes.filter(r=>r.horaInicio<=horaAgora&&r.horaFim>horaAgora);

  // Próximas reservas de hoje (ainda não começaram)
  const proximas=hojRes.filter(r=>r.horaInicio>horaAgora);

  // Reservas já encerradas hoje
  const encerradas=hojRes.filter(r=>r.horaFim<=horaAgora);

  // Ocupação das salas no mês
  const porSala=salas.map(s=>{
    const rs=mesRes.filter(r=>r.sala===s.id&&r.modo!=="mensal");
    const horas=rs.reduce((t,r)=>t+calcHoras(r.horaInicio,r.horaFim),0);
    // Max referência: 20 dias úteis x 13h por dia = 260h por sala (referência visual)
    return{...s,horas,reservas:rs.length,pct:Math.min(horas/260*100,100)};
  });

  // Profissionais com pendências no mês
  // Mesma conta da aba Cobranças (já com desconto por volume)
  const pendencias=[];let totalPago=0;
  const idsVistos=new Set();
  mesRes.forEach(r=>{if(r.userId)idsVistos.add(r.userId);});
  const multasMes=lancamentos.filter(l=>l.date?.slice(0,7)===mes||l.criadoEm?.slice(0,7)===mes);
  multasMes.forEach(l=>{if(l.userId)idsVistos.add(l.userId);});
  idsVistos.forEach(uid=>{
    const nome=mesRes.find(r=>r.userId===uid)?.userName||multasMes.find(l=>l.userId===uid)?.userName||uid;
    const c=calcCobrancaUsuario(uid,mes,reservas,lancamentos,config);
    totalPago+=c.pago;
    if(c.pendente>0)pendencias.push({uid,nome,total:c.pendente});
  });
  pendencias.sort((a,b)=>b.total-a.total);
  const totalPendente=pendencias.reduce((s,p)=>s+p.total,0);

  // Cor do indicador de sala agora
  const salaOcupadaAgora=new Set(agoraClinica.map(r=>r.sala));

  const SecTitle=({children,icon})=>(
    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:12}}>
      <span style={{fontSize:16}}>{icon}</span>
      <h3 style={{margin:0,color:C.text,fontSize:14,fontWeight:800}}>{children}</h3>
    </div>
  );

  const ReservaRow=({r,destaque})=>{
    const sala=salas.find(s=>s.id===r.sala);
    return(
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 0",borderBottom:`1px solid ${C.border}`,opacity:destaque===false?0.5:1}}>
        <div style={{width:3,height:36,borderRadius:4,background:sala?.cor||C.accent,flexShrink:0}}/>
        <div style={{minWidth:72,fontSize:12,fontWeight:700,color:C.textMid}}>{r.horaInicio}<span style={{fontWeight:400}}>–</span>{r.horaFim}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:13,fontWeight:700,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nomeAbrev(r.userName||"")}</div>
          <div style={{fontSize:11,color:sala?.cor||C.muted,fontWeight:600}}>{sala?.label||r.sala}</div>
        </div>
        {destaque&&<div style={{background:C.accentLight,color:C.accent,fontSize:10,fontWeight:800,padding:"2px 7px",borderRadius:20,flexShrink:0}}>AGORA</div>}
      </div>
    );
  };

  return(
    <div>
      {/* Cabeçalho */}
      <div style={{marginBottom:16}}>
        <h2 style={{margin:"0 0 2px",color:C.text,fontSize:20,fontWeight:800}}>Dashboard</h2>
        <div style={{fontSize:12,color:C.muted}}>{MONTH_FULL[agora.getMonth()]} {agora.getFullYear()} · {fmt(hojeStr)}</div>
      </div>

      <SeriesAcabando reservas={reservas} setReservas={setReservas} users={users} setUsers={setUsers} config={config} carregarIntervalo={carregarIntervalo}/>

      {/* Agora na clínica */}
      <Card style={{marginBottom:12,border:agoraClinica.length>0?`2px solid ${C.accent}`:undefined}}>
        <SecTitle icon="🏥">Agora na clínica</SecTitle>
        {/* Status das salas em tempo real */}
        <div style={{display:"flex",gap:8,marginBottom:agoraClinica.length>0?12:0,flexWrap:"wrap"}}>
          {salas.map(s=>{
            const ocupada=salaOcupadaAgora.has(s.id);
            const resAgora=agoraClinica.find(r=>r.sala===s.id);
            return(
              <div key={s.id} style={{flex:1,minWidth:90,background:ocupada?s.corLight:C.surfaceAlt,border:`1.5px solid ${ocupada?s.cor:C.border}`,borderRadius:10,padding:"8px 10px"}}>
                <div style={{fontSize:11,fontWeight:800,color:ocupada?s.cor:C.muted,marginBottom:2}}>{s.label}</div>
                {ocupada
                  ?<div style={{fontSize:11,color:C.text,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nomeAbrev(resAgora?.userName||"")}</div>
                  :<div style={{fontSize:11,color:C.muted}}>Livre</div>
                }
              </div>
            );
          })}
        </div>
        {agoraClinica.length===0&&<p style={{color:C.muted,fontSize:13,margin:0}}>Nenhuma sala ocupada no momento.</p>}
      </Card>

      {/* Stats do mês — 2 colunas */}
      {(()=>{
        const horasMes=mesRes.filter(r=>r.modo!=="mensal").reduce((s,r)=>s+calcHoras(r.horaInicio,r.horaFim),0);
        return(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
            <Stat label="Reservas no mês" value={mesRes.length} sub={`${horasMes.toFixed(0)}h · hoje: ${hojRes.length}`}/>
            <Stat label="Faturamento" value={fmtR(totalPago+totalPendente)} color={C.text}/>
            <Stat label="Recebido" value={fmtR(totalPago)} color={C.success}/>
            <Stat label="A receber" value={fmtR(totalPendente)} color={totalPendente>0?C.warning:C.success}/>
          </div>
        );
      })()}

      {/* Agenda de hoje — colunas por sala */}
      <Card style={{marginBottom:12}}>
        <SecTitle icon="📅">Hoje — {fmt(hojeStr)}</SecTitle>
        {hojRes.length===0
          ?<p style={{color:C.muted,fontSize:13,margin:0}}>Nenhum agendamento hoje.</p>
          :<div style={{display:"grid",gridTemplateColumns:`repeat(${salas.length},1fr)`,gap:8}}>
            {[...salas].sort((a,b)=>a.label.localeCompare(b.label,"pt-BR")).map(sala=>{
              const resSala=hojRes.filter(r=>r.sala===sala.id);
              return(
                <div key={sala.id}>
                  <div style={{fontSize:11,fontWeight:800,color:sala.cor,marginBottom:6,textAlign:"center",background:sala.corLight,borderRadius:6,padding:"3px 0"}}>{sala.label}</div>
                  {resSala.length===0
                    ?<div style={{fontSize:11,color:C.muted,textAlign:"center",padding:"8px 0"}}>—</div>
                    :resSala.map(r=>{
                      const agora2=r.horaInicio<=horaAgora&&r.horaFim>horaAgora;
                      const enc=r.horaFim<=horaAgora;
                      return(
                        <div key={r.id} style={{padding:"6px 4px",borderBottom:`1px solid ${C.border}`,opacity:enc?0.45:1}}>
                          <div style={{fontSize:11,fontWeight:700,color:C.textMid}}>{r.horaInicio}–{r.horaFim}</div>
                          <div style={{fontSize:12,fontWeight:700,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nomeAbrev(r.userName||"")}</div>
                          {agora2&&<div style={{background:C.accentLight,color:C.accent,fontSize:9,fontWeight:800,padding:"1px 5px",borderRadius:10,display:"inline-block",marginTop:2}}>AGORA</div>}
                        </div>
                      );
                    })
                  }
                </div>
              );
            })}
          </div>
        }
      </Card>

      {/* Ocupação mensal das salas */}
      <Card style={{marginBottom:12}}>
        <SecTitle icon="📊">Ocupação mensal — {MONTH_FULL[agora.getMonth()]} {agora.getFullYear()}</SecTitle>
        {porSala.map(s=>(
          <div key={s.id} style={{marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"baseline"}}>
              <span style={{fontSize:13,fontWeight:700,color:s.cor}}>{s.label}</span>
              <span style={{fontSize:12,color:C.textMid}}>{s.horas.toFixed(1)}h · {s.reservas} reservas</span>
            </div>
            <div style={{background:C.surfaceAlt,borderRadius:6,height:8,overflow:"hidden"}}>
              <div style={{width:`${s.pct}%`,background:s.cor,borderRadius:6,height:8,transition:"width 0.4s"}}/>
            </div>
          </div>
        ))}
      </Card>

      {/* Pendências do mês — ordem alfabética */}
      {pendencias.length>0&&(
        <Card style={{marginBottom:12}}>
          <SecTitle icon="⚠️">Pendências — {MONTH_FULL[agora.getMonth()]}</SecTitle>
          {[...pendencias].sort((a,b)=>(a.nome||"").localeCompare(b.nome||"","pt-BR")).map(p=>(
            <div key={p.uid} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
              <div style={{fontSize:13,fontWeight:600,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1}}>{nomeAbrev(p.nome)}</div>
              <div style={{fontSize:13,fontWeight:800,color:C.warning,flexShrink:0,marginLeft:10}}>{fmtR(p.total)}</div>
            </div>
          ))}
          <div style={{marginTop:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,color:C.muted}}>{pendencias.length} profissional(is) com pendência</span>
            <span style={{fontSize:13,fontWeight:800,color:C.danger}}>{fmtR(pendencias.reduce((s,p)=>s+p.total,0))}</span>
          </div>
        </Card>
      )}

    </div>
  );
}


function OcupacaoView({reservas,config,carregarIntervalo}){
  const salas=config.salas||[];
  const[mes,setMes]=useState(new Date().getMonth());
  const[ano,setAno]=useState(new Date().getFullYear());
  const mesStr=`${ano}-${String(mes+1).padStart(2,"0")}`;
  const{carregando,erroCarga}=useIntervalo(carregarIntervalo,`${mesStr}-01`,`${mesStr}-31`);
  const navMes=(dir)=>{
    if(dir===-1&&mes===0){setMes(11);setAno(a=>a-1);}
    else if(dir===1&&mes===11){setMes(0);setAno(a=>a+1);}
    else setMes(m=>m+dir);
  };
  const abre=Math.floor(horaParaMin(config.horaInicio||"08:00")/60);
  const fecha=Math.ceil(horaParaMin(config.horaFim||"21:00")/60);
  const fechaDia=(dow)=>dow===6?Math.min(fecha,16):fecha; // sábado até 16h; domingo fechado
  const diasNoMes=new Date(ano,mes+1,0).getDate();
  const nSalas=Math.max(1,salas.length);
  // quantas vezes cada dia da semana aparece no mês
  const ocorrencias=[0,0,0,0,0,0,0];
  for(let d=1;d<=diasNoMes;d++)ocorrencias[new Date(ano,mes,d,12).getDay()]++;
  const doMes=reservas.filter(r=>r.date?.slice(0,7)===mesStr&&r.modo!=="mensal"&&r.horaInicio&&r.horaFim);
  // horas reservadas por (dia da semana, hora) e por sala
  const celula={};const porSala={};
  doMes.forEach(r=>{
    const dow=new Date(r.date+"T12:00:00").getDay();
    const ini=horaParaMin(r.horaInicio),fim=horaParaMin(r.horaFim);
    for(let h=Math.floor(ini/60);h<Math.ceil(fim/60);h++){
      const sobreposto=Math.max(0,Math.min(fim,(h+1)*60)-Math.max(ini,h*60))/60;
      if(sobreposto<=0)continue;
      const k=dow+"|"+h;celula[k]=(celula[k]||0)+sobreposto;
      porSala[r.sala]=(porSala[r.sala]||0)+(h>=abre&&h<fechaDia(dow)?sobreposto:0);
    }
  });
  const horas=[];for(let h=abre;h<fecha;h++)horas.push(h);
  const dias=[1,2,3,4,5,6];
  const taxa=(dow,h)=>{
    if(h>=fechaDia(dow))return null;
    const cap=ocorrencias[dow]*nSalas;
    return cap>0?Math.min(1,(celula[dow+"|"+h]||0)/cap):0;
  };
  // capacidade e ocupação por sala
  let capSala=0;
  dias.forEach(dow=>{for(let h=abre;h<fechaDia(dow);h++)capSala+=ocorrencias[dow];});
  const resumoSalas=salas.map(sl=>{
    const hr=porSala[sl.id]||0;
    const receita=doMes.filter(r=>r.sala===sl.id).reduce((t,r)=>t+Number(r.valor||0),0);
    return{...sl,horas:hr,pct:capSala>0?Math.min(100,hr/capSala*100):0,receita};
  });
  const totalHoras=resumoSalas.reduce((t,x)=>t+x.horas,0);
  const pctGeral=capSala*nSalas>0?totalHoras/(capSala*nSalas)*100:0;
  const receitaTotal=resumoSalas.reduce((t,x)=>t+x.receita,0);
  const nomeDia=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const nomeDiaLongo=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
  // horários mais vazios (oportunidades)
  const vazios=[];
  dias.forEach(dow=>{horas.forEach(h=>{const t=taxa(dow,h);if(t!==null)vazios.push({dow,h,t});});});
  vazios.sort((a,b)=>a.t-b.t||a.dow-b.dow||a.h-b.h);
  const maisVazios=vazios.slice(0,6);
  const cor=(t)=>t===null?"#f0f0f0":`rgba(74,124,78,${(0.06+0.86*t).toFixed(2)})`;
  return(
    <div>
      <h2 style={{margin:"0 0 4px",color:C.text,fontSize:22,fontWeight:800}}>Ocupação</h2>
      <div style={{fontSize:12,color:C.muted,marginBottom:14}}>Quanto do espaço está reservado, por dia da semana e horário.</div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 16px"}}>
        <button onClick={()=>navMes(-1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>←</button>
        <div style={{fontWeight:800,color:C.text,fontSize:16}}>{MONTH_FULL[mes]} {ano}</div>
        <button onClick={()=>navMes(1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>→</button>
      </div>
      {carregando&&<div style={{fontSize:12,color:C.muted,marginBottom:8}}>⏳ Carregando dados do mês...</div>}
      {erroCarga&&<div style={{background:C.dangerLight,color:C.danger,borderRadius:8,padding:"6px 10px",fontSize:12,marginBottom:8}}>{erroCarga}</div>}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12,marginBottom:16}}>
        <Stat label="Ocupação geral" value={`${pctGeral.toFixed(0)}%`} color={C.accent}/>
        <Stat label="Horas reservadas" value={`${totalHoras.toFixed(0)}h`} color={C.text}/>
        <Stat label="Valor reservado" value={fmtR(receitaTotal)} color={C.text}/>
      </div>

      <Card style={{marginBottom:16}}>
        <div style={{fontSize:14,fontWeight:800,color:C.text,marginBottom:12}}>Por sala</div>
        {resumoSalas.map(sl=>(
          <div key={sl.id} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4,gap:8,flexWrap:"wrap"}}>
              <span style={{fontWeight:700,color:sl.cor}}>{sl.label}{sl.bloqueada?" (bloqueada)":""}</span>
              <span style={{color:C.textMid}}>{sl.horas.toFixed(0)}h · {sl.pct.toFixed(0)}% · {fmtR(sl.receita)}</span>
            </div>
            <div style={{height:8,background:C.surfaceAlt,borderRadius:6,overflow:"hidden"}}><div style={{width:`${sl.pct}%`,height:"100%",background:sl.cor,borderRadius:6}}/></div>
          </div>
        ))}
        <div style={{fontSize:11,color:C.muted}}>Percentual sobre o horário de funcionamento (segunda a sexta {String(abre).padStart(2,"0")}h às {String(fecha).padStart(2,"0")}h; sábado até 16h).</div>
      </Card>

      <Card style={{marginBottom:16,padding:14}}>
        <div style={{fontSize:14,fontWeight:800,color:C.text,marginBottom:4}}>Mapa de ocupação</div>
        <div style={{fontSize:12,color:C.muted,marginBottom:10}}>Quanto mais escuro, mais ocupado (média das {nSalas} salas no mês).</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"separate",borderSpacing:2,fontSize:11,tableLayout:"fixed"}}>
            <thead><tr><th style={{width:42}}></th>{dias.map(d=>(<th key={d} style={{color:C.textMid,fontWeight:700,padding:"2px 0"}}>{nomeDia[d]}</th>))}</tr></thead>
            <tbody>
              {horas.map(h=>(
                <tr key={h}>
                  <td style={{color:C.muted,textAlign:"right",paddingRight:6,fontSize:10}}>{String(h).padStart(2,"0")}h</td>
                  {dias.map(d=>{
                    const t=taxa(d,h);
                    return(<td key={d} style={{background:cor(t),borderRadius:4,height:28,textAlign:"center",color:t!==null&&t>0.55?"#fff":C.textMid,fontWeight:700}}>{t===null?"":(t>0?Math.round(t*100)+"%":"")}</td>);
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card style={{padding:14}}>
        <div style={{fontSize:14,fontWeight:800,color:C.text,marginBottom:8}}>💡 Horários mais vazios do mês</div>
        {maisVazios.map((x,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"6px 0",borderBottom:`1px solid ${C.border}`,color:C.textMid}}>
          <span>{nomeDiaLongo[x.dow]}, {String(x.h).padStart(2,"0")}:00 às {String(x.h+1).padStart(2,"0")}:00</span>
          <strong style={{color:x.t===0?C.danger:C.warning}}>{Math.round(x.t*100)}% ocupado</strong>
        </div>))}
        {maisVazios.length===0&&<div style={{fontSize:13,color:C.muted}}>Sem dados.</div>}
      </Card>
    </div>
  );
}


function CobrancasView({reservas,setReservas,lancamentos,setLancamentos,users,setUsers,config,carregarIntervalo}){
  const salas=config.salas||[];
  const[mes,setMes]=useState(new Date().getMonth());
  const[ano,setAno]=useState(new Date().getFullYear());
  const[filtroPro,setFiltroPro]=useState("");

  const mesStr=`${ano}-${String(mes+1).padStart(2,"0")}`;
  const{carregando:carregandoMes,erroCarga:erroMes}=useIntervalo(carregarIntervalo,`${mesStr}-01`,`${mesStr}-31`);
  const modoLabel={avulsa:"Hora Avulsa",periodo:"Período",mensal:"Mensal"};

  const lista=reservas.filter(r=>(r.date?.slice(0,7)===mesStr)||(r.modo==="mensal"&&r.mesMensal===mesStr));
  const multasMes=lancamentos.filter(l=>(l.date?.slice(0,7)===mesStr)||(l.criadoEm?.slice(0,7)===mesStr));

  const todosIds={};
  lista.forEach(r=>{if(r.userId&&r.userName)todosIds[r.userId]=r.userName;});
  multasMes.forEach(l=>{if(l.userId&&l.userName)todosIds[l.userId]=l.userName;});

  // Filtra pelos dados do profissional selecionado (ou todos)
  const listaFiltrada=filtroPro?lista.filter(r=>r.userId===filtroPro):lista;
  const multasFiltradas=filtroPro?multasMes.filter(l=>l.userId===filtroPro):multasMes;

  const totalReservas=listaFiltrada.reduce((s,r)=>s+Number(r.valor||0),0);
  const totalMultas=multasFiltradas.reduce((s,l)=>s+Number(l.valor||0),0);
  const totalGeral=totalReservas+totalMultas;
  const pagoReservas=listaFiltrada.filter(r=>r.pago).reduce((s,r)=>s+Number(r.valor||0),0);
  const pagoMultas=multasFiltradas.filter(l=>l.pago||l.valor===0).reduce((s,l)=>s+Number(l.valor||0),0);
  const totalPago=pagoReservas+pagoMultas;

  const togglePago=async(id)=>{
    const r=reservas.find(x=>x.id===id);if(!r)return;
    const u=cleanObj({...r,pago:!r.pago});
    await setDoc(doc(db,"reservas",id),u);
    setReservas(prev=>prev.map(x=>x.id===id?u:x));
  };
  const togglePagoMulta=async(id)=>{
    const l=lancamentos.find(x=>x.id===id);if(!l)return;
    const u={...l,pago:!l.pago};
    await setDoc(doc(db,"lancamentos",id),u);
    setLancamentos(prev=>prev.map(x=>x.id===id?u:x));
  };
  const quitarTudo=async(userId)=>{
    const idsRes=lista.filter(r=>r.userId===userId&&!r.pago).map(r=>r.id);
    for(const id of idsRes){const r=reservas.find(x=>x.id===id);if(r){await setDoc(doc(db,"reservas",id),{...r,pago:true});}}
    setReservas(prev=>prev.map(r=>idsRes.includes(r.id)?{...r,pago:true}:r));
    const idsMultas=multasMes.filter(l=>l.userId===userId&&!l.pago&&l.valor>0).map(l=>l.id);
    for(const id of idsMultas){const l=lancamentos.find(x=>x.id===id);if(l){await setDoc(doc(db,"lancamentos",id),{...l,pago:true});}}
    setLancamentos(prev=>prev.map(l=>idsMultas.includes(l.id)?{...l,pago:true}:l));
  };

  const faixasVol=(config.faixasDescontoVolume||DEFAULT_CONFIG.faixasDescontoVolume).slice().sort((a,b)=>b.horas-a.horas);
  const calcDescontoVolume=(horas)=>{const f=faixasVol.find(x=>horas>=x.horas);return f||null;};

  const porUser=Object.entries(todosIds)
    .filter(([userId])=>!filtroPro||userId===filtroPro)
    .map(([userId,name])=>({userId,name,...calcCobrancaUsuario(userId,mesStr,reservas,lancamentos,config)}))
    .filter(p=>p.reservas.length>0||p.multas.length>0).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));

  // ---------- Cobrança por WhatsApp ----------
  const[aba,setAba]=useState("detalhes");
  const[pedindoTel,setPedindoTel]=useState(null); // {userId,valor,erro}
  const usuarioDe=(userId)=>users.find(x=>(x.uid||x.id)===userId);
  const salvarNoUsuario=async(userId,campos)=>{
    const u=usuarioDe(userId);const docId=u?(u.uid||u.id):userId;
    await comTimeout(setDoc(doc(db,"users",docId),campos,{merge:true}));
    setUsers(prev=>prev.map(x=>(x.uid||x.id)===docId?{...x,...campos,cobrancaEnviada:campos.cobrancaEnviada?{...(x.cobrancaEnviada||{}),...campos.cobrancaEnviada}:x.cobrancaEnviada}:x));
  };
  const marcarEnviada=async(userId,marcar)=>{
    try{await salvarNoUsuario(userId,{cobrancaEnviada:{[mesStr]:marcar?new Date().toISOString():null}});}
    catch(e){alert("Não foi possível salvar a marcação.\n\n"+msgErro(e));}
  };
  const enviadaEm=(userId)=>{const v=usuarioDe(userId)?.cobrancaEnviada?.[mesStr];return v||null;};
  const fmtQuando=(iso)=>{try{return new Date(iso).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}};
  const linkDoPro=(pro)=>{const u=usuarioDe(pro.userId);return linkWhatsApp(u?.whatsapp,msgCobranca({nome:pro.name,mesStr,valor:pro.pendente,config}));};
  const salvarTelEAbrir=async(pro)=>{
    const tel=pedindoTel?.valor||"";
    if(!normalizarWhatsApp(tel)){setPedindoTel(t=>({...t,erro:"Número inválido. Use DDD + número, ex: (11) 99999-9999."}));return;}
    // abre o WhatsApp já no clique (evita bloqueio de pop-up) e depois grava
    window.open(linkWhatsApp(tel,msgCobranca({nome:pro.name,mesStr,valor:pro.pendente,config})),"_blank","noopener");
    try{
      await salvarNoUsuario(pro.userId,{whatsapp:tel.trim(),cobrancaEnviada:{[mesStr]:new Date().toISOString()}});
      setPedindoTel(null);
    }catch(e){setPedindoTel(t=>({...t,erro:"O WhatsApp abriu, mas não consegui salvar o número: "+msgErro(e)}));}
  };
  const botaoWhats=(pro,pequeno)=>{
    if(pro.pendente<=0)return null;
    const link=linkDoPro(pro);
    const estilo={display:"inline-flex",alignItems:"center",gap:6,background:"#25D366",color:"#fff",border:"none",borderRadius:8,padding:pequeno?"5px 10px":"8px 14px",fontSize:pequeno?12:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",textDecoration:"none",flexShrink:0};
    if(link)return(<a href={link} target="_blank" rel="noopener noreferrer" onClick={()=>marcarEnviada(pro.userId,true)} style={estilo}>💬 WhatsApp</a>);
    return(<button onClick={()=>setPedindoTel({userId:pro.userId,valor:"",erro:""})} style={{...estilo,background:C.surfaceAlt,color:C.textMid,border:`1px solid ${C.border}`}}>💬 Cadastrar WhatsApp</button>);
  };
  const formTel=(pro)=>pedindoTel&&pedindoTel.userId===pro.userId&&(
    <div style={{background:C.surfaceAlt,borderRadius:10,padding:12,marginTop:8,width:"100%"}}>
      <div style={{fontSize:13,color:C.textMid,marginBottom:6}}>Este profissional ainda não tem WhatsApp cadastrado. Digite o número (com DDD):</div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <input type="tel" inputMode="tel" placeholder="(11) 99999-9999" value={pedindoTel.valor} onChange={e=>setPedindoTel(t=>({...t,valor:e.target.value,erro:""}))}
          style={{flex:1,minWidth:160,background:C.white,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",fontSize:14,fontFamily:"inherit"}}/>
        <Btn small onClick={()=>salvarTelEAbrir(pro)}>Salvar e abrir WhatsApp</Btn>
        <Btn small variant="secondary" onClick={()=>setPedindoTel(null)}>Cancelar</Btn>
      </div>
      {pedindoTel.erro&&<div style={{fontSize:12,color:C.danger,marginTop:6}}>{pedindoTel.erro}</div>}
    </div>
  );

  const opcoesProf=[{value:"",label:"Todos os profissionais"},...Object.entries(todosIds).map(([id,name])=>({value:id,label:name})).sort((a,b)=>a.label.localeCompare(b.label,"pt-BR"))];

  // Relatório PDF
  const[modalRelatorio,setModalRelatorio]=useState(false);
  const[tipoRelatorio,setTipoRelatorio]=useState("resumido");

  const gerarRelatorio=()=>{
    const nomeMes=MONTH_FULL[mes];
    const profsFiltrados=filtroPro?porUser.filter(p=>p.userId===filtroPro):porUser;
    const profSort=[...profsFiltrados].sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    const isDetalhado=tipoRelatorio==="detalhado";
    const nomeClinica=config.nomeClinica||"Casa Aquarela";

    let linhas="";
    for(const pro of profSort){
      const totalDevido=(pro.total-pro.pago);
      const valorFinal=pro.valorFinal;
      const valorPendente=pro.pendente;

      if(isDetalhado){
        const reservasOrdenadas=[...pro.reservas].sort((a,b)=>a.date<b.date?-1:1);
        const multasOrdenadas=[...pro.multas].sort((a,b)=>a.date<b.date?-1:1);
        const reservasHtml=reservasOrdenadas.map(r=>{
          const sala=salas.find(s=>s.id===r.sala);
          const horario=r.horaInicio&&r.horaFim?` (${r.horaInicio}–${r.horaFim})`:"";
          const pago=r.pago?'<span class="pago">Pago</span>':'<span class="pendente">Pendente</span>';
          return `<tr><td>${fmt(r.date)}</td><td>${sala?sala.label:r.sala||"—"}</td><td>${horario}</td><td class="val">${fmtR(r.valor||0)}</td><td>${pago}</td></tr>`;
        }).join("");
        const multasHtml=multasOrdenadas.map(l=>{
          const dispensada=l.valor===0;
          return `<tr class="multa-row"><td>${fmt(l.date)}</td><td colspan="2">${l.justificativa||"Cancelamento"}</td><td class="val">${dispensada?"Dispensada":fmtR(l.valor||0)}</td><td>${l.pago||dispensada?'<span class="pago">Pago</span>':'<span class="pendente">Pendente</span>'}</td></tr>`;
        }).join("");
        const descontoHtml=pro.faixaAtingida?`<div class="desconto-info">🎯 Faixa de desconto atingida: ${pro.faixaAtingida.horas}h+ → ${pro.descontoVolumePct}% — Valor com desconto: <strong>${fmtR(pro.totalResComDesconto)}</strong> (economia: ${fmtR(pro.totalRes-pro.totalResComDesconto)})</div>`:"";
        linhas+=`
          <div class="pro-bloco">
            <div class="pro-header">
              <span class="pro-nome">${pro.name}</span>
              <span class="pro-total ${valorPendente>0?"pendente-txt":"pago-txt"}">${valorPendente>0?fmtR(valorPendente)+" pendente":"✓ Quitado"}</span>
            </div>
            <div class="pro-resumo">
              🕐 ${pro.horasTotais.toFixed(1)}h reservadas &nbsp;|&nbsp; Valor cheio: ${fmtR(pro.totalRes)}${pro.totalMul>0?` &nbsp;|&nbsp; Multas: ${fmtR(pro.totalMul)}`:""}
            </div>
            ${descontoHtml}
            ${pro.reservas.length>0?`<table><thead><tr><th>Data</th><th>Sala</th><th>Horário</th><th>Valor</th><th>Status</th></tr></thead><tbody>${reservasHtml}</tbody></table>`:""}
            ${pro.multas.length>0?`<div class="multas-titulo">Multas por cancelamento</div><table><thead><tr><th>Data</th><th colspan="2">Descrição</th><th>Valor</th><th>Status</th></tr></thead><tbody>${multasHtml}</tbody></table>`:""}
            <div class="pro-total-linha">Total a receber: <strong>${fmtR(valorFinal)}</strong> &nbsp;|&nbsp; Pago: ${fmtR(pro.pago)} &nbsp;|&nbsp; <span class="${valorPendente>0?"pendente-txt":"pago-txt"}">Pendente: ${fmtR(valorPendente)}</span></div>
          </div>`;
      } else {
        linhas+=`
          <div class="pro-bloco resumido">
            <span class="pro-nome">${pro.name}</span>
            <div class="resumido-info">
              ${pro.horasTotais>0?`🕐 ${pro.horasTotais.toFixed(1)}h`:""}
              ${pro.faixaAtingida?`<span class="badge-desc">${pro.descontoVolumePct}% desc.</span>`:""}
            </div>
            <span class="pro-total-val ${valorPendente>0?"pendente-txt":"pago-txt"}">${valorPendente>0?fmtR(valorPendente)+" pendente":"✓ Quitado"}</span>
          </div>`;
      }
    }

    const html=`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório de Cobranças — ${nomeMes}/${ano}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Helvetica Neue',Arial,sans-serif;color:#2C3E2D;background:#fff;padding:28px 32px;font-size:13px;}
  .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;padding-bottom:16px;border-bottom:2px solid #4A7C4E;}
  .clinic-name{font-size:22px;font-weight:800;color:#4A7C4E;}
  .report-title{font-size:15px;color:#4A5C4B;margin-top:4px;}
  .report-meta{text-align:right;font-size:12px;color:#8A9E8B;}
  .pro-bloco{border:1px solid #DDD5C0;border-radius:8px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid;}
  .pro-bloco.resumido{display:flex;align-items:center;gap:12px;padding:12px 16px;}
  .pro-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;}
  .pro-nome{font-size:15px;font-weight:700;color:#2C3E2D;}
  .pro-resumo{font-size:12px;color:#4A5C4B;margin-bottom:6px;background:#F0EBE0;padding:6px 10px;border-radius:6px;}
  .desconto-info{font-size:12px;color:#4A7C4E;background:#EEF5EE;padding:6px 10px;border-radius:6px;margin-bottom:8px;}
  .pro-total-linha{font-size:12px;color:#4A5C4B;margin-top:8px;padding-top:6px;border-top:1px solid #DDD5C0;}
  .pro-total-val{font-size:14px;font-weight:700;margin-left:auto;}
  .resumido-info{font-size:12px;color:#8A9E8B;flex:1;}
  .badge-desc{background:#EEF5EE;color:#4A7C4E;border-radius:4px;padding:1px 6px;font-weight:600;}
  table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px;}
  th{background:#F0EBE0;color:#4A5C4B;padding:6px 8px;text-align:left;font-weight:600;}
  td{padding:5px 8px;border-top:1px solid #EEE;}
  td.val{text-align:right;font-weight:600;}
  tr.multa-row td{color:#C0392B;}
  .multas-titulo{font-size:11px;color:#C0392B;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-top:12px;margin-bottom:4px;}
  .pago{color:#4A7C4E;font-weight:600;}
  .pendente{color:#C07A00;font-weight:600;}
  .pendente-txt{color:#C07A00;font-weight:700;}
  .pago-txt{color:#4A7C4E;font-weight:700;}
  .footer{margin-top:28px;padding-top:12px;border-top:1px solid #DDD5C0;font-size:11px;color:#8A9E8B;text-align:center;}
  @media print{body{padding:16px 18px;}@page{margin:1.5cm;}}
</style>
</head>
<body>
<div class="header">
  <div>
    <div class="clinic-name">${nomeClinica}</div>
    <div class="report-title">Relatório de Cobranças — ${nomeMes}/${ano}${isDetalhado?" (Detalhado)":" (Resumido)"}</div>
  </div>
  <div class="report-meta">
    <div>Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</div>
    <div>${filtroPro&&profSort[0]?"Profissional: "+profSort[0].name:"Todos os profissionais"}</div>
  </div>
</div>
${linhas}
<div class="footer">${nomeClinica} · Relatório gerado automaticamente</div>
</body>
</html>`;

    const w=window.open("","_blank","width=900,height=700");
    if(w){
      w.document.write(html);
      w.document.close();
      setTimeout(()=>w.print(),400);
    }
    setModalRelatorio(false);
  };

  // Componente de linha padrao
  const[modalDesconto,setModalDesconto]=useState(null);
  const[descForm,setDescForm]=useState({tipo:"pct",valor:"",justificativa:""});

  const aplicarDesconto=async()=>{
    const r=modalDesconto;
    const valorOrig=Number(r.valor||0);
    let novoValor=valorOrig;
    if(descForm.tipo==="pct") novoValor=+(valorOrig*(1-Number(descForm.valor)/100)).toFixed(2);
    else novoValor=Math.max(0,+(valorOrig-Number(descForm.valor)).toFixed(2));
    const u=cleanObj({...r,valor:novoValor,valorOriginal:valorOrig,desconto:descForm.valor,tipoDesconto:descForm.tipo,justificativaDesconto:descForm.justificativa});
    await setDoc(doc(db,"reservas",r.id),u);
    setReservas(prev=>prev.map(x=>x.id===r.id?u:x));
    setModalDesconto(null);setDescForm({tipo:"pct",valor:"",justificativa:""});
  };

  const LinhaItem=({data,sala,tipo,horario,valor,pago,onToggle,isMulta,dispensada,justificativa,onDesconto,valorOriginal})=>(
    <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 0",borderTop:`1px solid ${C.border}`,flexWrap:"wrap"}}>
      <div style={{fontSize:13,color:C.textMid,minWidth:86,flexShrink:0}}>{data}</div>
      {sala&&<SalaTag salaId={sala} salas={salas}/>}
      {tipo&&<Badge label={tipo} bg={isMulta?C.dangerLight:C.accentLight} color={isMulta?C.danger:C.accent}/>}
      {horario&&<span style={{fontSize:12,color:C.textMid}}>{horario}</span>}
      {justificativa&&<span style={{fontSize:11,color:C.muted,fontStyle:"italic",flex:1}}>📝 {justificativa}</span>}
      <span style={{flex:1}}/>
      <div style={{textAlign:"right",flexShrink:0}}>
        <div style={{fontSize:14,fontWeight:700,color:isMulta&&!dispensada?C.danger:C.text}}>
          {dispensada?"Dispensada":fmtR(valor)}
        </div>
        {valorOriginal&&valorOriginal!==valor&&(
          <div style={{fontSize:11,color:C.muted,textDecoration:"line-through"}}>{fmtR(valorOriginal)}</div>
        )}
      </div>
      {!isMulta&&onDesconto&&!dispensada&&(
        <button onClick={onDesconto} style={{background:C.mostardaLight,color:C.mostarda,border:`1px solid ${C.mostarda}44`,borderRadius:6,padding:"4px 8px",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>
          % Desc.
        </button>
      )}
      {dispensada
        ?<Badge label="Dispensada" bg={C.successLight} color={C.success}/>
        :<button onClick={onToggle} style={{background:pago?C.successLight:isMulta?C.dangerLight:C.warningLight,color:pago?C.success:isMulta?C.danger:C.warning,border:`1px solid ${pago?C.success:isMulta?C.danger:C.warning}44`,borderRadius:6,padding:"4px 10px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>
          {pago?"✓ Pago":"Pendente"}
        </button>
      }
    </div>
  );

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <h2 style={{margin:0,color:C.text,fontSize:22,fontWeight:800}}>Cobranças</h2>
        <Btn onClick={()=>setModalRelatorio(true)}>📄 Relatório</Btn>
      </div>
      {carregandoMes&&<div style={{fontSize:12,color:C.muted,marginBottom:8}}>⏳ Carregando dados do mês...</div>}
      {erroMes&&<div style={{background:C.dangerLight,color:C.danger,borderRadius:8,padding:"6px 10px",fontSize:12,marginBottom:8}}>{erroMes}</div>}

      {/* Modal relatório */}
      {modalRelatorio&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div style={{background:C.white,borderRadius:16,padding:28,maxWidth:420,width:"100%",boxShadow:"0 8px 32px rgba(0,0,0,0.18)"}}>
            <div style={{fontWeight:800,fontSize:17,color:C.text,marginBottom:4}}>📄 Gerar Relatório</div>
            <div style={{fontSize:13,color:C.muted,marginBottom:18}}>{MONTH_FULL[mes]}/{ano} · {filtroPro?porUser.find(p=>p.userId===filtroPro)?.name||"Profissional":"Todos os profissionais"}</div>
            <div style={{fontWeight:700,fontSize:13,color:C.textMid,marginBottom:10}}>Tipo de relatório:</div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
              {[["resumido","📋 Resumido","Apenas nome do profissional e valor a pagar"],["detalhado","🗂️ Detalhado","Datas, salas, horários e multas que compõem o valor"]].map(([v,l,desc])=>(
                <button key={v} onClick={()=>setTipoRelatorio(v)}
                  style={{display:"flex",flexDirection:"column",alignItems:"flex-start",padding:"12px 14px",border:`2px solid ${tipoRelatorio===v?C.accent:C.border}`,borderRadius:10,background:tipoRelatorio===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
                  <span style={{fontWeight:700,fontSize:14,color:tipoRelatorio===v?C.accent:C.text}}>{l}</span>
                  <span style={{fontSize:12,color:C.muted,marginTop:2}}>{desc}</span>
                </button>
              ))}
            </div>
            <div style={{display:"flex",gap:10}}>
              <Btn variant="secondary" onClick={()=>setModalRelatorio(false)}>Cancelar</Btn>
              <Btn onClick={gerarRelatorio} style={{flex:1}}>Gerar PDF</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Abas */}
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {[["detalhes","📋 Detalhes"],["whatsapp","💬 Cobrar por WhatsApp"]].map(([v,l])=>(
          <button key={v} onClick={()=>setAba(v)} style={{flex:1,padding:"10px 8px",border:`2px solid ${aba===v?C.accent:C.border}`,borderRadius:10,background:aba===v?C.accentLight:C.white,color:aba===v?C.accent:C.textMid,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
        ))}
      </div>

      {/* Filtros */}
      <div style={{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap",alignItems:"flex-end"}}>
        <div style={{width:140}}><Field label="Mês" value={mes} onChange={v=>setMes(Number(v))} options={MONTH_SHORT.map((n,i)=>({value:i,label:n}))}/></div>
        <div style={{width:90}}><Field label="Ano" value={ano} onChange={v=>setAno(Number(v))} options={[2024,2025,2026,2027].map(y=>({value:y,label:String(y)}))}/></div>
        <div style={{flex:1,minWidth:200}}><Field label="Profissional" value={filtroPro} onChange={setFiltroPro} options={opcoesProf}/></div>
      </div>

      {/* Vencimento */}
      <div style={{background:C.warningLight,border:`1px solid ${C.warning}33`,borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:13,color:C.textMid}}>
        📅 Vencimento de <strong>{MONTH_FULL[mes]}/{ano}</strong>: <strong style={{color:C.danger}}>{fmt(vencimentoMes(mesStr))}</strong>
      </div>

      {aba==="whatsapp"&&(()=>{
        const pendentes=porUser.filter(p=>p.pendente>0);
        const quitados=porUser.filter(p=>p.pendente<=0);
        const enviadas=pendentes.filter(p=>enviadaEm(p.userId)).length;
        return(
          <div>
            <div style={{fontSize:13,color:C.textMid,marginBottom:12}}>
              Cobrança de <strong>{nomeMesAno(mesStr)}</strong> · {enviadas} de {pendentes.length} enviadas. Ao tocar em WhatsApp, a conversa abre com a mensagem pronta (você só aperta enviar) e a caixinha é marcada. Se não chegou a enviar, desmarque.
            </div>
            {pendentes.length===0&&<Card><p style={{color:C.muted,margin:0}}>Nenhuma cobrança pendente neste mês. 🎉</p></Card>}
            {pendentes.map(pro=>{
              const quando=enviadaEm(pro.userId);
              const u=usuarioDe(pro.userId);
              return(
                <Card key={pro.userId} style={{marginBottom:10,padding:14}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                    <div style={{flex:1,minWidth:170}}>
                      <div style={{fontWeight:800,color:C.text,fontSize:15}}>{pro.name}</div>
                      <div style={{fontSize:12,color:C.muted,marginTop:2}}>{nomeMesAno(mesStr)} · <strong style={{color:C.warning,fontSize:14}}>{fmtR(pro.pendente)}</strong>{!u?.whatsapp&&" · sem WhatsApp"}</div>
                    </div>
                    {botaoWhats(pro,false)}
                  </div>
                  <label style={{display:"flex",alignItems:"center",gap:8,marginTop:10,fontSize:13,color:quando?C.success:C.textMid,cursor:"pointer"}}>
                    <input type="checkbox" checked={!!quando} onChange={e=>marcarEnviada(pro.userId,e.target.checked)} style={{width:18,height:18,accentColor:C.accent}}/>
                    {quando?`Cobrança enviada · aberta em ${fmtQuando(quando)}`:"Cobrança enviada"}
                  </label>
                  {formTel(pro)}
                </Card>
              );
            })}
            {quitados.length>0&&<div style={{fontSize:12,color:C.muted,marginTop:8}}>✓ Quitados neste mês: {quitados.map(p=>p.name).join(", ")}</div>}
          </div>
        );
      })()}

      {aba==="detalhes"&&<>
      {/* Totais gerais */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))",gap:12,marginBottom:24}}>
        <Stat label="Reservas" value={fmtR(porUser.reduce((t,p)=>t+p.totalRes,0))} color={C.text}/>
        <Stat label="Multas" value={fmtR(porUser.reduce((t,p)=>t+p.totalMul,0))} color={C.danger}/>
        {porUser.some(p=>p.faixaAtingida)&&<Stat label="Desc. volume" value={"− "+fmtR(porUser.reduce((t,p)=>t+(p.faixaAtingida?p.totalRes-p.totalResComDesconto:0),0))} color={C.success}/>}
        <Stat label="Total" value={fmtR(porUser.reduce((t,p)=>t+p.valorFinal,0))} color={C.text}/>
        <Stat label="Recebido" value={fmtR(porUser.reduce((t,p)=>t+(p.valorFinal-p.pendente),0))} color={C.success}/>
        <Stat label="Pendente" value={fmtR(porUser.reduce((t,p)=>t+p.pendente,0))} color={C.warning}/>
      </div>

      {/* Por profissional */}
      {porUser.length===0&&<Card><p style={{color:C.muted,margin:0}}>Nenhuma movimentação neste período.</p></Card>}
      {porUser.map(pro=>(<Card key={pro.userId} style={{marginBottom:16}}>

        {/* Cabeçalho do profissional */}
        <div style={{marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,marginBottom:8}}>
            <span style={{fontWeight:800,color:C.text,fontSize:15}}>{pro.name}</span>
            <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              {pro.pendente>0
                ?<><span style={{fontSize:13,color:C.warning,fontWeight:700}}>{fmtR(pro.pendente)} pendente</span>
                  {botaoWhats(pro,true)}
                  <Btn variant="success" small onClick={()=>quitarTudo(pro.userId)}>Quitar tudo</Btn></>
                :<span style={{fontSize:13,color:C.success,fontWeight:600}}>✓ Quitado</span>
              }
            </div>
          </div>
          {formTel(pro)}
          {/* Resumo de horas e desconto por volume */}
          <div style={{background:C.surfaceAlt,borderRadius:8,padding:"10px 12px",display:"flex",gap:16,flexWrap:"wrap",alignItems:"center"}}>
            <div style={{fontSize:13,color:C.textMid}}>
              🕐 <strong>{pro.horasTotais.toFixed(1)}h</strong> reservadas
            </div>
            <div style={{fontSize:13,color:C.textMid}}>
              Valor cheio: <strong>{fmtR(pro.totalRes)}</strong>
            </div>
            {pro.faixaAtingida?(
              <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                <span style={{background:C.successLight,color:C.success,borderRadius:6,padding:"2px 8px",fontSize:12,fontWeight:700}}>
                  🎯 Faixa {pro.faixaAtingida.horas}h+ → {pro.descontoVolumePct}% desconto
                </span>
                <span style={{fontSize:13,color:C.success,fontWeight:700}}>
                  Com desconto: {fmtR(pro.totalResComDesconto)}
                </span>
                <span style={{fontSize:12,color:C.muted}}>
                  (economia: {fmtR(pro.totalRes-pro.totalResComDesconto)})
                </span>
              </div>
            ):(
              <span style={{fontSize:12,color:C.muted}}>
                {pro.horasTotais>0?(()=>{const prox=([...faixasVol].reverse().find(f=>f.horas>pro.horasTotais));return prox?`Faltam ${(prox.horas-pro.horasTotais).toFixed(1)}h para ${prox.pct}% de desconto`:""})():"Sem faixa de desconto"}
              </span>
            )}
            {pro.totalMul>0&&<div style={{fontSize:13,color:C.danger}}>Multas: <strong>{fmtR(pro.totalMul)}</strong></div>}
          </div>
        </div>

        {/* Reservas */}
        {pro.reservas.length>0&&(<>
          <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginTop:4,marginBottom:2}}>Reservas</div>
          {pro.reservas.map(r=>(
            <LinhaItem key={r.id}
              data={fmt(r.date)}
              sala={r.sala}
              tipo={modoLabel[r.modo]||r.modo}
              horario={r.horaInicio&&r.horaFim?`${r.horaInicio}–${r.horaFim}`:""}
              valor={r.valor||0}
              valorOriginal={r.valorOriginal}
              pago={r.pago}
              onToggle={()=>togglePago(r.id)}
              onDesconto={()=>{setModalDesconto(r);setDescForm({tipo:"pct",valor:"",justificativa:"Desconto especial"});}}
              isMulta={false}
            />
          ))}
          {modalDesconto&&modalDesconto.userId===pro.userId&&(
            <div style={{background:C.mostardaLight,border:`1px solid ${C.mostarda}44`,borderRadius:10,padding:14,marginTop:8}}>
              <div style={{fontWeight:700,color:C.mostarda,marginBottom:10,fontSize:13}}>% Aplicar desconto — {modalDesconto.userName}</div>
              <div style={{display:"flex",gap:8,marginBottom:10}}>
                {[["pct","Percentual (%)"],["fixo","Valor fixo (R$)"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setDescForm(f=>({...f,tipo:v}))}
                    style={{flex:1,padding:"7px",border:`2px solid ${descForm.tipo===v?C.mostarda:C.border}`,borderRadius:8,background:descForm.tipo===v?C.mostardaLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:600,fontSize:12,color:descForm.tipo===v?C.mostarda:C.textMid}}>
                    {l}
                  </button>
                ))}
              </div>
              <div style={{display:"flex",gap:8,marginBottom:8}}>
                <input type="number" placeholder={descForm.tipo==="pct"?"Ex: 10 (%)":"Ex: 5 (R$)"} value={descForm.valor} onChange={e=>setDescForm(f=>({...f,valor:e.target.value}))}
                  style={{flex:1,background:C.white,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:13,fontFamily:"inherit"}}/>
                <input type="text" placeholder="Justificativa" value={descForm.justificativa} onChange={e=>setDescForm(f=>({...f,justificativa:e.target.value}))}
                  style={{flex:2,background:C.white,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:13,fontFamily:"inherit"}}/>
              </div>
              {descForm.valor&&<div style={{fontSize:12,color:C.textMid,marginBottom:8}}>
                Valor original: {fmtR(modalDesconto.valor)} → Novo valor: {fmtR(descForm.tipo==="pct"?modalDesconto.valor*(1-Number(descForm.valor)/100):Math.max(0,modalDesconto.valor-Number(descForm.valor)))}
              </div>}
              <div style={{display:"flex",gap:8}}>
                <Btn variant="secondary" small onClick={()=>setModalDesconto(null)}>Cancelar</Btn>
                <Btn small onClick={aplicarDesconto} style={{background:C.mostarda,color:"#fff",border:"none"}}>Aplicar desconto</Btn>
              </div>
            </div>
          )}
        </>)}

        {/* Multas */}
        {pro.multas.length>0&&(<>
          <div style={{fontSize:11,color:C.danger,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginTop:14,marginBottom:2}}>Multas por cancelamento</div>
          {pro.multas.map(l=>(
            <LinhaItem key={l.id}
              data={fmt(l.date)}
              sala={l.sala||null}
              tipo={l.modoOriginal?modoLabel[l.modoOriginal]||"Cancelamento":"Cancelamento"}
              horario={l.horaInicio&&l.horaFim?`${l.horaInicio}–${l.horaFim}`:""}
              valor={l.valor||0}
              pago={l.pago}
              onToggle={()=>togglePagoMulta(l.id)}
              isMulta={true}
              dispensada={l.valor===0}
              justificativa={l.justificativa}
            />
          ))}
        </>)}

      </Card>))}
      </>}
    </div>
  );
}



function ProfissionaisView({users,setUsers,reservas,setReservas,carregarIntervalo,carregarReservasDoUsuario,config}){
  const[modal,setModal]=useState(false);
  const[editando,setEditando]=useState(null);
  const[form,setForm]=useState({nome:"",email:"",senha:"",role:"professional",color:"#4A7C4E"});
  const[erro,setErro]=useState("");
  const[saving,setSaving]=useState(false);
  const[modalDescPadrão,setModalDescPadrão]=useState(null); // {u, count} para confirmação retroativa
  const[aplicando,setAplicando]=useState(false);
  const[modalDuplic,setModalDuplic]=useState(null); // {manter, remover} para merge de duplicados
  const[merging,setMerging]=useState(false);
  const[estendendo,setEstendendo]=useState(false);
  const[resultadoExtensao,setResultadoExtensao]=useState(null); // {series, criadas}

  // Renova horários fixos até 6 meses a partir de hoje (todos os profissionais ou só um)
  const estenderSeries=async()=>{
    setEstendendo(true);
    setResultadoExtensao(null);
    try{
      const res=await executarRenovacao({carregarIntervalo,setReservas,incluirFixas:false,listarFaltando:true,salas:config?.salas,titulo:"Estender os horários fixos de TODOS os profissionais"});
      if(res)setResultadoExtensao({series:res.series,criadas:res.criadas});
    }catch(e){alert("Não foi possível estender as séries.\n\n"+msgErro(e));}
    setEstendendo(false);
  };
  const[renovandoUid,setRenovandoUid]=useState(null);
  const renovarProfissional=async(u)=>{
    const id=u.uid||u.id;
    setRenovandoUid(id);
    try{
      const res=await executarRenovacao({carregarIntervalo,setReservas,incluirFixas:false,salas:config?.salas,filtro:(k,r)=>r.userId===id,titulo:`Renovar os horários fixos de ${u.nome||"este profissional"}`});
      if(res&&res.criadas>0)alert(`✅ ${res.criadas} reserva(s) criada(s) para ${u.nome||"o profissional"}, até ${fmt(res.dataLimite)}.${res.conflitos?`\n${res.conflitos} data(s) foram puladas por conflito.`:""}`);
    }catch(e){alert("Não foi possível renovar.\n\n"+msgErro(e));}
    setRenovandoUid(null);
  };

  const listaParaExportar=()=>users.filter(u=>(u.uid||u.id)&&u.role!=="manager").map(u=>({nome:u.nome||"",email:u.email||"",whatsapp:u.whatsapp||""})).sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR"));
  const exportarPlanilha=()=>{
    const linhas=[["Nome completo","E-mail","WhatsApp"],...listaParaExportar().map(x=>[x.nome,x.email,x.whatsapp])];
    const csv="\uFEFF"+linhas.map(l=>l.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(";")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="profissionais-casa-aquarela.csv";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  const exportarPDF=()=>{
    const lista=listaParaExportar();
    const linhas=lista.map((x,i)=>`<tr><td>${i+1}</td><td>${escHtml(x.nome)}</td><td>${escHtml(x.email)}</td><td>${escHtml(x.whatsapp)||"—"}</td></tr>`).join("");
    const html=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Profissionais cadastrados</title><style>body{font-family:Arial,sans-serif;color:#2C3E2D;padding:28px 32px;font-size:13px}h1{font-size:20px;color:#4A7C4E;margin:0 0 4px}p{color:#8A9E8B;margin:0 0 16px;font-size:12px}table{width:100%;border-collapse:collapse}th{background:#F0EBE0;text-align:left;padding:7px 8px;font-size:12px}td{padding:6px 8px;border-top:1px solid #EEE}@media print{@page{margin:1.5cm}}</style></head><body><h1>${escHtml(DEFAULT_CONFIG.nomeClinica)} · Profissionais cadastrados</h1><p>${lista.length} profissional(is) · gerado em ${new Date().toLocaleDateString("pt-BR")}</p><table><thead><tr><th>#</th><th>Nome completo</th><th>E-mail</th><th>WhatsApp</th></tr></thead><tbody>${linhas}</tbody></table></body></html>`;
    const w=window.open("","_blank","width=900,height=700");
    if(w){w.document.write(html);w.document.close();setTimeout(()=>w.print(),400);}
    else alert("O navegador bloqueou a janela. Permita pop-ups ou use o botão Planilha.");
  };

  const abrirNovo=()=>{setEditando(null);setForm({nome:"",email:"",senha:"",whatsapp:"",role:"professional",color:"#4A7C4E",desconto:""});setErro("");setModal(true);};
  const abrirEditar=(u)=>{setEditando(u);setForm({nome:u.nome||"",email:u.email||"",senha:"",whatsapp:u.whatsapp||"",role:u.role||"professional",color:u.color||"#4A7C4E",desconto:u.desconto!=null?String(u.desconto):""});setErro("");setModal(true);};

  // Detecta pares de duplicados (mesmo nome, UIDs diferentes) — normaliza acentos para pegar variações como Gonçalves/Goncalves
  const normNome=n=>(n||"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  // Inclui todos os usuários com uid — assim perfis com role incomum (ex: "admin", null) também aparecem e podem ser mesclados/deletados
  const profissionais=users.filter(u=>u.uid||u.id);
  const duplicados=[];
  const nomesVistos={};
  for(const u of profissionais){
    const nKey=normNome(u.nome);
    if(nomesVistos[nKey])duplicados.push({a:nomesVistos[nKey],b:u});
    else nomesVistos[nKey]=u;
  }

  const salvar=async()=>{
    setErro("");setSaving(true);
    try{
      if(editando){
        // Usa editando.uid como docId principal; fallback para editando.id (campo injetado pelo fetchCollection)
        const docId=editando.uid||editando.id;
        const atualizado={...editando,nome:form.nome,whatsapp:(form.whatsapp||"").trim(),role:form.role,color:form.color,desconto:form.desconto!==""?Number(form.desconto):0};
        // cleanObj preserva valor 0 (desconto), então não filtramos 0
        const limpo=Object.fromEntries(Object.entries(atualizado).filter(([,v])=>v!==undefined));
        await setDoc(doc(db,"users",docId),limpo);
        setUsers(prev=>prev.map(u=>(u.uid===docId||u.id===docId)?limpo:u));
        setModal(false);
        // Se tem desconto padrão configurado, oferece aplicar retroativamente
        const desc=Number(form.desconto||0);
        if(desc>0){
          const todasDoProf=await carregarReservasDoUsuario(docId);
          const resDoProf=todasDoProf.filter(r=>r.userId===docId&&!r.pago);
          if(resDoProf.length>0)setModalDescPadrão({u:limpo,count:resDoProf.length,docId});
        }
      } else {
        const cred=await createUserWithEmailAndPassword(auth,form.email,form.senha);
        const novoUser={uid:cred.user.uid,email:form.email,nome:form.nome,whatsapp:(form.whatsapp||"").trim(),role:form.role,color:form.color||"#4A7C4E",desconto:form.desconto?Number(form.desconto):0,criadoEm:new Date().toISOString()};
        await setDoc(doc(db,"users",cred.user.uid),novoUser);
        setUsers(prev=>[...prev,novoUser]);
        setModal(false);setForm({nome:"",email:"",senha:"",whatsapp:"",role:"professional",color:"#4A7C4E"});
      }
    }catch(e){
      if(e.code==="auth/email-already-in-use")setErro("Este e-mail já está cadastrado.");
      else if(e.code==="auth/weak-password")setErro("A senha precisa ter pelo menos 6 caracteres.");
      else setErro("Erro ao salvar. Tente novamente.");
    }
    setSaving(false);
  };

  // Aplica desconto padrão retroativamente em reservas não pagas
  const aplicarDescontoRetro=async()=>{
    if(!modalDescPadrão)return;
    setAplicando(true);
    const{u,docId}=modalDescPadrão;
    const desc=Number(u.desconto||0);
    const todasDoProf=await carregarReservasDoUsuario(docId);
    const resDoProf=todasDoProf.filter(r=>r.userId===docId&&!r.pago);
    for(const r of resDoProf){
      const valorOrig=Number(r.valorOriginal||r.valor||0);
      const novoValor=+(valorOrig*(1-desc/100)).toFixed(2);
      const atualizado=Object.fromEntries(Object.entries({...r,valor:novoValor,valorOriginal:valorOrig,desconto:desc,tipoDesconto:"pct",justificativaDesconto:`Desconto padrão ${desc}%`}).filter(([,v])=>v!==undefined));
      await setDoc(doc(db,"reservas",r.id),atualizado);
    }
    setReservas(prev=>prev.map(r=>{
      if(r.userId!==docId||r.pago)return r;
      const valorOrig=Number(r.valorOriginal||r.valor||0);
      const novoValor=+(valorOrig*(1-desc/100)).toFixed(2);
      return Object.fromEntries(Object.entries({...r,valor:novoValor,valorOriginal:valorOrig,desconto:desc,tipoDesconto:"pct",justificativaDesconto:`Desconto padrão ${desc}%`}).filter(([,v])=>v!==undefined));
    }));
    setAplicando(false);
    setModalDescPadrão(null);
    alert(`Desconto de ${desc}% aplicado em ${resDoProf.length} reserva(s) não pagas.`);
  };

  // Merge de duplicados: migra reservas do UID removido para o UID mantido e deleta o documento extra
  const confirmarMerge=async()=>{
    if(!modalDuplic)return;
    setMerging(true);
    const{manter,remover}=modalDuplic;
    const uidManter=manter.uid||manter.id;
    const uidRemover=remover.uid||remover.id;
    await carregarReservasDoUsuario(uidRemover);
    const todasReservas=await carregarReservasDoUsuario(uidManter);
    const resDoRemovido=todasReservas.filter(r=>r.userId===uidRemover);
    const resDoMantido=todasReservas.filter(r=>r.userId===uidManter);
    // Verifica conflitos antes de migrar: reserva do removido no mesmo slot do mantido
    const conflitos=resDoRemovido.filter(r=>
      resDoMantido.some(m=>m.date===r.date&&m.sala===r.sala&&horaParaMin(m.horaInicio)<horaParaMin(r.horaFim)&&horaParaMin(m.horaFim)>horaParaMin(r.horaInicio))
    );
    if(conflitos.length>0){
      const exemplos=conflitos.slice(0,3).map(r=>`${fmt(r.date)} ${r.horaInicio}-${r.horaFim}`).join(", ");
      const ok=window.confirm(`⚠️ Foram encontrados ${conflitos.length} conflito(s) de horário entre os dois perfis (ex: ${exemplos}). As reservas conflitantes do perfil removido serão IGNORADAS e mantidas apenas as do perfil que ficará. Deseja continuar?`);
      if(!ok){setMerging(false);return;}
    }
    // Migra reservas sem conflito
    let migradas=0;
    let ignoradas=0;
    for(const r of resDoRemovido){
      const temConflito=resDoMantido.some(m=>m.date===r.date&&m.sala===r.sala&&horaParaMin(m.horaInicio)<horaParaMin(r.horaFim)&&horaParaMin(m.horaFim)>horaParaMin(r.horaInicio));
      if(temConflito){
        // Conflito: deleta a reserva duplicada em vez de migrar
        await deleteDoc(doc(db,"reservas",r.id));
        ignoradas++;
      } else {
        const atualizado=Object.fromEntries(Object.entries({...r,userId:uidManter,userName:manter.nome,userColor:manter.color||"#4A7C4E"}).filter(([,v])=>v!==undefined));
        await setDoc(doc(db,"reservas",r.id),atualizado);
        migradas++;
      }
    }
    setReservas(prev=>prev
      .filter(r=>!(r.userId===uidRemover&&resDoMantido.some(m=>m.date===r.date&&m.sala===r.sala&&horaParaMin(m.horaInicio)<horaParaMin(r.horaFim)&&horaParaMin(m.horaFim)>horaParaMin(r.horaInicio))))
      .map(r=>r.userId===uidRemover?{...r,userId:uidManter,userName:manter.nome,userColor:manter.color||"#4A7C4E"}:r)
    );
    // Deleta o documento de usuário duplicado
    await deleteDoc(doc(db,"users",uidRemover));
    setUsers(prev=>prev.filter(u=>(u.uid||u.id)!==uidRemover));
    setMerging(false);
    setModalDuplic(null);
    alert(`Pronto! ${migradas} reserva(s) migrada(s).${ignoradas>0?` ${ignoradas} reserva(s) com conflito de horário foram removidas.`:""} Perfil duplicado excluído.`);
  };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <h2 style={{margin:0,color:C.text,fontSize:22,fontWeight:800}}>Profissionais</h2>
        <Btn onClick={abrirNovo}>+ Cadastrar</Btn>
      </div>
      <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:12}}>
        <span style={{fontSize:13,color:C.textMid,flex:1,minWidth:150}}><strong>{users.filter(u=>(u.uid||u.id)&&u.role!=="manager").length}</strong> profissionais cadastrados</span>
        <Btn small variant="secondary" onClick={exportarPDF}>📄 Lista em PDF</Btn>
        <Btn small variant="secondary" onClick={exportarPlanilha}>📊 Planilha</Btn>
      </div>

      {/* Botão de manutenção: estender séries */}
      <Card style={{marginBottom:16,background:C.accentLight,border:`1px solid ${C.accent}44`}}>
        <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:C.text}}>🔄 Estender de todos os profissionais</div>
            <div style={{fontSize:12,color:C.textMid,marginTop:2}}>Estende todos os horários fixos (semanal, quinzenal, parceria) até 6 meses a partir de hoje. Datas ocupadas por outro profissional são puladas e listadas antes de gravar. Para renovar só um profissional, use o botão Renovar no cartão dele.</div>
            {resultadoExtensao&&(
              resultadoExtensao.criadas===0
                ?<div style={{fontSize:12,color:C.textMid,marginTop:4}}>✅ Todas as séries já estão com 6 meses garantidos.</div>
                :<div style={{fontSize:12,color:C.success,marginTop:4,fontWeight:600}}>✅ {resultadoExtensao.criadas} horário(s) garantido(s) em {resultadoExtensao.series} série(s).</div>
            )}
          </div>
          <Btn onClick={estenderSeries} disabled={estendendo} style={{flexShrink:0}}>
            {estendendo?"Processando...":"Estender todos"}
          </Btn>
        </div>
      </Card>

      {/* Alerta de duplicados */}
      {duplicados.map(({a,b},i)=>(
        <div key={i} style={{background:C.dangerLight,border:`1px solid ${C.danger}44`,borderRadius:10,padding:"12px 16px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
          <div>
            <div style={{fontWeight:700,color:C.danger,fontSize:13}}>⚠️ Perfil duplicado detectado: <strong>{a.nome}</strong></div>
            <div style={{fontSize:12,color:C.textMid,marginTop:2}}>ID 1: {a.uid||a.id} &nbsp;·&nbsp; ID 2: {b.uid||b.id}</div>
          </div>
          <Btn small onClick={()=>setModalDuplic({manter:a,remover:b})}>🔗 Resolver duplicata</Btn>
        </div>
      ))}

      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[...profissionais].sort((a,b)=>(a.nome||a.email||"").localeCompare(b.nome||b.email||"","pt-BR")).map(u=>(<Card key={u.uid||u.id} style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:40,height:40,borderRadius:"50%",background:u.color||C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,color:"#fff",fontSize:16,flexShrink:0}}>
            {u.nome?.charAt(0)?.toUpperCase()||"?"}
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:15,fontWeight:700,color:C.text}}>{u.nome}</div>
            <div style={{fontSize:12,color:C.muted}}>{u.email}</div>
            <div style={{fontSize:12,color:u.whatsapp?C.muted:C.warning}}>{u.whatsapp?`📱 ${u.whatsapp}`:"📱 sem WhatsApp cadastrado"}</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:3}}>
              <span style={{background:u.role==="manager"?C.warningLight:C.accentLight,color:u.role==="manager"?C.warning:C.accent,padding:"1px 6px",borderRadius:4,fontSize:11,fontWeight:600}}>
                {u.role==="manager"?"Gestor":"Profissional"}
              </span>
              {Number(u.desconto||0)>0&&<span style={{background:C.mostardaLight,color:C.mostarda,padding:"1px 6px",borderRadius:4,fontSize:11,fontWeight:600}}>
                {u.desconto}% desc. padrão
              </span>}
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",justifyContent:"flex-end"}}>
            <div style={{width:20,height:20,borderRadius:"50%",background:u.color||C.accent,border:`2px solid ${C.border}`}}/>
            {u.role!=="manager"&&<Btn variant="secondary" small disabled={renovandoUid===(u.uid||u.id)||estendendo} onClick={()=>renovarProfissional(u)}>{renovandoUid===(u.uid||u.id)?"Renovando...":"🔄 Renovar horários"}</Btn>}
            <Btn variant="secondary" small onClick={()=>abrirEditar(u)}>✏️ Editar</Btn>
            {/* Botão de merge manual: aparece quando existe outro profissional com nome parecido */}
            {profissionais.filter(o=>(o.uid||o.id)!==(u.uid||u.id)&&normNome(o.nome)===normNome(u.nome)).map(outro=>(
              <Btn key={outro.uid||outro.id} small onClick={()=>setModalDuplic({manter:u,remover:outro})} style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}44`,fontSize:11}}>🔗 Mesclar duplicata</Btn>
            ))}
          </div>
        </Card>))}
        {profissionais.length===0&&<Card><p style={{color:C.muted,margin:0}}>Nenhum profissional cadastrado ainda.</p></Card>}
      </div>

      {/* Modal editar/criar */}
      {modal&&(
        <Modal title={editando?"Editar Profissional":"Novo Profissional"} onClose={()=>setModal(false)}>
          {editando&&<div style={{background:C.accentLight,border:`1px solid ${C.accent}33`,borderRadius:8,padding:"8px 12px",fontSize:13,color:C.textMid,marginBottom:14}}>
            Editando: <strong>{editando.nome}</strong> — e-mail não pode ser alterado aqui.
          </div>}
          <Field label="Nome completo *" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} placeholder="Nome Sobrenome"/>
          {!editando&&<Field label="E-mail *" type="email" value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} placeholder="nome@email.com"/>}
          {!editando&&<Field label="Senha inicial *" type="password" value={form.senha} onChange={v=>setForm(f=>({...f,senha:v}))} placeholder="Mínimo 6 caracteres" helper="O profissional usará esta senha para entrar"/>}
          <Field label="WhatsApp (com DDD)" type="tel" value={form.whatsapp||""} onChange={v=>setForm(f=>({...f,whatsapp:v}))} placeholder="(11) 99999-9999" helper="Usado no botão de cobrança por WhatsApp"/>
          <Field label="Tipo de acesso" value={form.role} onChange={v=>setForm(f=>({...f,role:v}))} options={[{value:"professional",label:"Profissional"},{value:"manager",label:"Gestor"}]}/>
          <Field label="Desconto padrão (%)" type="number" value={form.desconto||""} onChange={v=>setForm(f=>({...f,desconto:v}))} placeholder="Ex: 100 para isenção total" helper="Aplicado automaticamente ao criar reservas. Use 100 para isenção total."/>
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>Cor na agenda</label>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <input type="color" value={form.color||"#4A7C4E"} onChange={e=>setForm(f=>({...f,color:e.target.value}))} style={{width:44,height:36,border:`1px solid ${C.border}`,borderRadius:8,cursor:"pointer"}}/>
              <div style={{width:32,height:32,borderRadius:"50%",background:form.color||"#4A7C4E"}}/>
              <span style={{fontSize:13,color:C.textMid}}>Cor nos blocos da agenda</span>
            </div>
          </div>
          {erro&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:12}}>{erro}</div>}
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn variant="secondary" onClick={()=>setModal(false)}>Cancelar</Btn>
            <Btn onClick={salvar} disabled={saving}>{saving?"Salvando...":(editando?"Salvar":"Cadastrar")}</Btn>
          </div>
        </Modal>
      )}

      {/* Modal aplicar desconto retroativo */}
      {modalDescPadrão&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div style={{background:C.white,borderRadius:16,padding:28,maxWidth:420,width:"100%",boxShadow:"0 8px 32px rgba(0,0,0,0.18)"}}>
            <div style={{fontWeight:800,fontSize:16,color:C.text,marginBottom:10}}>Aplicar desconto retroativamente?</div>
            <p style={{fontSize:13,color:C.textMid,marginBottom:16}}>
              <strong>{modalDescPadrão.u.nome}</strong> tem desconto padrão de <strong>{modalDescPadrão.u.desconto}%</strong>.<br/>
              Existem <strong>{modalDescPadrão.count} reserva(s) não pagas</strong> sem esse desconto aplicado.<br/>
              Deseja aplicar agora em todas as reservas pendentes?
            </p>
            <div style={{display:"flex",gap:10}}>
              <Btn variant="secondary" onClick={()=>setModalDescPadrão(null)}>Não, só nas novas</Btn>
              <Btn onClick={aplicarDescontoRetro} disabled={aplicando} style={{flex:1}}>{aplicando?"Aplicando...":"Sim, aplicar em todas"}</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Modal merge de duplicados */}
      {modalDuplic&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div style={{background:C.white,borderRadius:16,padding:28,maxWidth:460,width:"100%",boxShadow:"0 8px 32px rgba(0,0,0,0.18)"}}>
            <div style={{fontWeight:800,fontSize:16,color:C.danger,marginBottom:10}}>🔗 Resolver perfil duplicado</div>
            <p style={{fontSize:13,color:C.textMid,marginBottom:14}}>
              Dois perfis com o mesmo nome foram encontrados. O sistema vai manter um e migrar todas as reservas do outro para ele, depois excluir o perfil duplicado.
            </p>
            <div style={{background:C.accentLight,borderRadius:10,padding:"12px 14px",marginBottom:12}}>
              <div style={{fontWeight:700,fontSize:13,color:C.accent,marginBottom:4}}>✅ Perfil a MANTER:</div>
              <div style={{fontSize:13,color:C.text}}><strong>{modalDuplic.manter.nome}</strong></div>
              <div style={{fontSize:12,color:C.muted}}>ID: {modalDuplic.manter.uid||modalDuplic.manter.id} · {modalDuplic.manter.email}</div>
              <div style={{fontSize:12,color:C.muted}}>Reservas: {reservas.filter(r=>r.userId===(modalDuplic.manter.uid||modalDuplic.manter.id)).length}</div>
            </div>
            <div style={{background:C.dangerLight,borderRadius:10,padding:"12px 14px",marginBottom:16}}>
              <div style={{fontWeight:700,fontSize:13,color:C.danger,marginBottom:4}}>🗑️ Perfil a REMOVER:</div>
              <div style={{fontSize:13,color:C.text}}><strong>{modalDuplic.remover.nome}</strong></div>
              <div style={{fontSize:12,color:C.muted}}>ID: {modalDuplic.remover.uid||modalDuplic.remover.id} · {modalDuplic.remover.email}</div>
              <div style={{fontSize:12,color:C.muted}}>Reservas que serão migradas: {reservas.filter(r=>r.userId===(modalDuplic.remover.uid||modalDuplic.remover.id)).length}</div>
            </div>
            <div style={{fontSize:12,color:C.warning,marginBottom:14}}>⚠️ Deseja inverter? Feche e clique em "Resolver duplicata" novamente — o sistema sempre mantém o primeiro cadastro encontrado. Se precisar inverter, edite o perfil antes.</div>
            <div style={{display:"flex",gap:10}}>
              <Btn variant="secondary" onClick={()=>setModalDuplic(null)}>Cancelar</Btn>
              <Btn onClick={confirmarMerge} disabled={merging} style={{flex:1,background:C.danger,border:"none"}}>{merging?"Mesclando...":"Confirmar e mesclar"}</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


function ConfigView({config,setConfig}){
  const[form,setForm]=useState(JSON.parse(JSON.stringify(config)));
  const[salvo,setSalvo]=useState(false);
  const[novasSalas,setNovasSalas]=useState(form.salas||[]);
  const[faixas,setFaixas]=useState(form.faixasDescontoVolume||DEFAULT_CONFIG.faixasDescontoVolume);
  const salvar=async()=>{
    const novo={...form,salas:novasSalas,faixasDescontoVolume:faixas,pixChave:String(form.pixChave??DEFAULT_CONFIG.pixChave).trim(),pixTitular:String(form.pixTitular??DEFAULT_CONFIG.pixTitular).trim()};
    await setDoc(doc(db,"config","main"),novo);
    setConfig(novo);setSalvo(true);setTimeout(()=>setSalvo(false),2000);
  };
  const[backupEstado,setBackupEstado]=useState("");
  const[backupBusy,setBackupBusy]=useState(false);
  const[ultimoBackup,setUltimoBackup]=useState(()=>{try{return localStorage.getItem("ultimoBackupCasaAquarela")||"";}catch(e){return "";}});
  const fazerBackup=async()=>{
    if(backupBusy)return;
    setBackupBusy(true);setBackupEstado("Baixando os dados... pode levar alguns segundos.");
    try{
      const dados={geradoEm:new Date().toISOString(),versao:1};
      const contagem={};
      for(const col of ["reservas","users","lancamentos","despesas","historico","config"]){
        setBackupEstado(`Baixando ${col}...`);
        const snap=await comTimeout(getDocs(collection(db,col)),90000);
        dados[col]=snap.docs.map(d=>({_id:d.id,...d.data()}));
        contagem[col]=dados[col].length;
      }
      const url=URL.createObjectURL(new Blob([JSON.stringify(dados)],{type:"application/json"}));
      const a=document.createElement("a");a.href=url;a.download=`backup-casa-aquarela-${hojeLocal()}.json`;document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
      const agora=new Date().toISOString();
      try{localStorage.setItem("ultimoBackupCasaAquarela",agora);}catch(e){}
      setUltimoBackup(agora);
      setBackupEstado(`✓ Backup gerado: ${contagem.reservas} reservas, ${contagem.users} cadastros, ${contagem.lancamentos} lançamentos, ${contagem.despesas} despesas, ${contagem.historico} registros de histórico.`);
    }catch(e){setBackupEstado("Não foi possível gerar o backup. "+msgErro(e));}
    setBackupBusy(false);
  };
  const editFaixa=(i,campo,val)=>setFaixas(fs=>fs.map((f,j)=>j===i?{...f,[campo]:Number(val)}:f));
  const setPeriodo=(k,campo,val)=>setForm(f=>({...f,periodos:{...f.periodos,[k]:{...f.periodos[k],[campo]:val}}}));
  const addSala=()=>setNovasSalas(s=>[...s,{id:uid(),label:`Sala ${s.length+1}`,cor:"#6366F1",corLight:"#EEF2FF"}]);
  const removeSala=(id)=>{if(novasSalas.length<=1)return alert("Precisa ter ao menos uma sala.");setNovasSalas(s=>s.filter(x=>x.id!==id));};
  const editSala=(id,campo,val)=>setNovasSalas(s=>s.map(x=>x.id===id?{...x,[campo]:val}:x));
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h2 style={{margin:0,color:C.text,fontSize:22,fontWeight:800}}>Configurações</h2>
        <div style={{display:"flex",gap:10,alignItems:"center"}}>{salvo&&<span style={{color:C.success,fontSize:13,fontWeight:600}}>✓ Salvo!</span>}<Btn onClick={salvar}>Salvar configurações</Btn></div>
      </div>
      <Card style={{marginBottom:20}}>
        <h3 style={{margin:"0 0 16px",color:C.text,fontSize:16,fontWeight:700}}>Identidade & horários</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
          <Field label="Nome da clínica" value={form.nomeClinica} onChange={v=>setForm(f=>({...f,nomeClinica:v}))}/>
          <Field label="Abertura" type="time" value={form.horaInicio} onChange={v=>setForm(f=>({...f,horaInicio:v}))}/>
          <Field label="Fechamento" type="time" value={form.horaFim} onChange={v=>setForm(f=>({...f,horaFim:v}))}/>
        </div>
      </Card>
      <Card style={{marginBottom:20}}>
        <h3 style={{margin:"0 0 4px",color:C.text,fontSize:16,fontWeight:700}}>Pagamento (Pix)</h3>
        <p style={{margin:"0 0 12px",fontSize:13,color:C.muted}}>Aparece para os profissionais na tela inicial e na mensagem de cobrança por WhatsApp.</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Field label="Chave Pix" value={form.pixChave??DEFAULT_CONFIG.pixChave} onChange={v=>setForm(f=>({...f,pixChave:v}))} helper="Ex: e-mail, CPF/CNPJ ou telefone"/>
          <Field label="Nome do titular (como aparece no banco)" value={form.pixTitular??DEFAULT_CONFIG.pixTitular} onChange={v=>setForm(f=>({...f,pixTitular:v}))} helper="Os profissionais conferem este nome antes de pagar"/>
        </div>
      </Card>
      <Card style={{marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{margin:0,color:C.text,fontSize:16,fontWeight:700}}>Salas</h3>
          <Btn small onClick={addSala}>+ Nova Sala</Btn>
        </div>
        {novasSalas.map(s=>(<div key={s.id} style={{display:"flex",gap:10,alignItems:"center",marginBottom:10,padding:12,background:C.surfaceAlt,borderRadius:10}}>
          <input value={s.label} onChange={e=>editSala(s.id,"label",e.target.value)} style={{flex:1,background:C.white,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 10px",fontSize:14,fontFamily:"inherit",color:C.text}}/>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
            <label style={{fontSize:10,color:C.muted}}>Cor</label>
            <input type="color" value={s.cor} onChange={e=>editSala(s.id,"cor",e.target.value)} style={{width:36,height:30,border:"none",borderRadius:6,cursor:"pointer"}}/>
          </div>
          {novasSalas.length>1&&<Btn variant="danger" small onClick={()=>removeSala(s.id)}>✕</Btn>}
        </div>))}
      </Card>
      <Card style={{marginBottom:20}}>
        <h3 style={{margin:"0 0 16px",color:C.text,fontSize:16,fontWeight:700}}>Valores de sublocação</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          <Field label="Hora avulsa (R$/h)" type="number" value={form.valorHoraAvulsa} onChange={v=>setForm(f=>({...f,valorHoraAvulsa:Number(v)}))} helper="Tarifa para reservas avulsas"/>
          <Field label="Hora quinzenal (R$/h)" type="number" value={form.valorHoraQuinzenal||38} onChange={v=>setForm(f=>({...f,valorHoraQuinzenal:Number(v)}))} helper="Tarifa para reservas quinzenais"/>
          <Field label="Hora fixa semanal (R$/h)" type="number" value={form.valorHoraFixa||33} onChange={v=>setForm(f=>({...f,valorHoraFixa:Number(v)}))} helper="Tarifa para pacotes semanais"/>
          <Field label="Parceria (R$/h)" type="number" value={form.valorParceria||50} onChange={v=>setForm(f=>({...f,valorParceria:Number(v)}))} helper="Tarifa especial para profissionais parceiros"/>
          <div>
            <div style={{fontSize:12,color:C.textMid,marginBottom:5,fontWeight:600}}>Mensalidade</div>
            <div style={{background:C.surfaceAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 12px",fontSize:14,color:C.muted,fontStyle:"italic"}}>A combinar com gestores</div>
          </div>
        </div>
        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:16}}>
          <div style={{fontSize:13,color:C.textMid,marginBottom:12,fontWeight:600}}>Períodos do dia — valores fixos</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12}}>
            {Object.entries(form.periodos).map(([k,p])=>(<div key={k} style={{background:C.surfaceAlt,borderRadius:10,padding:14,border:`1px solid ${C.border}`}}>
              <Field label="Nome" value={p.label} onChange={v=>setPeriodo(k,"label",v)}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}><Field label="Início" type="time" value={p.inicio} onChange={v=>setPeriodo(k,"inicio",v)}/><Field label="Fim" type="time" value={p.fim} onChange={v=>setPeriodo(k,"fim",v)}/></div>
              <Field label="Valor (R$)" type="number" value={p.valor||0} onChange={v=>setPeriodo(k,"valor",Number(v))}/>
              <div style={{background:C.accentLight,borderRadius:8,padding:"7px 12px",fontSize:13,color:C.accent,fontWeight:700,textAlign:"center"}}>{p.label}: {fmtR(p.valor||0)}</div>
            </div>))}
          </div>
        </div>
      </Card>
      <Card style={{marginBottom:20}}>
        <h3 style={{margin:"0 0 4px",color:C.text,fontSize:16,fontWeight:700}}>Backup dos dados</h3>
        <p style={{margin:"0 0 12px",fontSize:13,color:C.muted}}>Baixa um arquivo com todas as reservas, cadastros, lançamentos, despesas e histórico. O arquivo contém dados pessoais dos profissionais: guarde em local seguro. Usa leituras do Firebase (milhares de documentos), então faça no máximo uma vez por semana.</p>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <Btn onClick={fazerBackup} disabled={backupBusy}>{backupBusy?"Gerando...":"⬇️ Baixar backup agora"}</Btn>
          <span style={{fontSize:12,color:C.muted}}>{ultimoBackup?`Último backup neste aparelho: ${new Date(ultimoBackup).toLocaleString("pt-BR")}`:"Nenhum backup feito neste aparelho ainda."}</span>
        </div>
        {backupEstado&&<div style={{fontSize:13,color:backupEstado.startsWith("✓")?C.success:backupEstado.startsWith("Não")?C.danger:C.textMid,marginTop:10}}>{backupEstado}</div>}
      </Card>
      <Card style={{marginBottom:20}}>
        <h3 style={{margin:"0 0 4px",color:C.text,fontSize:16,fontWeight:700}}>Desconto por volume de horas</h3>
        <p style={{margin:"0 0 16px",fontSize:13,color:C.muted}}>Aplicado automaticamente em Cobranças quando o profissional atinge a faixa no mês.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12}}>
          {faixas.map((f,i)=>(
            <div key={i} style={{background:C.surfaceAlt,borderRadius:10,padding:14,border:`1px solid ${C.border}`}}>
              <div style={{fontSize:12,color:C.muted,fontWeight:600,marginBottom:10}}>Faixa {i+1}</div>
              <Field label="A partir de (horas)" type="number" value={f.horas} onChange={v=>editFaixa(i,"horas",v)}/>
              <Field label="Desconto (%)" type="number" value={f.pct} onChange={v=>editFaixa(i,"pct",v)}/>
              <div style={{background:C.accentLight,borderRadius:8,padding:"7px 12px",fontSize:13,color:C.accent,fontWeight:700,textAlign:"center"}}>{f.horas}h+ → {f.pct}% de desconto</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}


function HistoricoView({historico,users,reservas}){
  const[filtroPro,setFiltroPro]=useState("");
  const[filtroTipo,setFiltroTipo]=useState("todos");

  const profissionais=users.filter(u=>u.uid||u.id);
  const opcoesProf=[{value:"",label:"Todos os profissionais"},...[...profissionais].sort((a,b)=>(a.nome||a.email||"").localeCompare(b.nome||b.email||"","pt-BR")).map(p=>({value:p.uid||p.id,label:p.nome||p.email}))];

  const fmtDtHr=(iso)=>{
    if(!iso)return"";
    return new Date(iso).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
  };

  const getSalaLabel=(salaId)=>{
    if(!salaId)return"";
    if(salaId==="sala1")return"Sala 1";
    if(salaId==="sala2")return"Sala 2";
    return salaId;
  };

  const getTimestamp=(h)=>h.canceladoEm||h.editadoEm||h.criadoEm||"";

  // Filtra e ordena
  const listaFiltrada=historico
    .filter(h=>{
      if(filtroPro&&h.userId!==filtroPro)return false;
      if(filtroTipo==="reservas"&&h.tipo!=="criacao")return false;
      if(filtroTipo==="cancelamentos"&&h.tipo!=="cancelamento")return false;
      if(filtroTipo==="edicoes"&&h.tipo!=="edicao")return false;
      return true;
    })
    .sort((a,b)=>getTimestamp(b).localeCompare(getTimestamp(a)));

  const TipoBadge=({tipo})=>{
    const cfg={
      cancelamento:{bg:C.dangerLight,color:C.danger,label:"Cancelamento"},
      criacao:{bg:C.successLight,color:C.success,label:"Nova reserva"},
      edicao:{bg:C.accentLight,color:C.accent,label:"Edição"},
    }[tipo]||{bg:C.surfaceAlt,color:C.muted,label:tipo};
    return<span style={{background:cfg.bg,color:cfg.color,borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:700,flexShrink:0}}>{cfg.label}</span>;
  };

  const DotColor=({tipo})=>{
    const colors={cancelamento:C.danger,criacao:C.success,edicao:C.accent};
    return<div style={{width:8,height:8,borderRadius:"50%",background:colors[tipo]||C.muted,flexShrink:0,marginTop:6}}/>;
  };

  return(
    <div>
      <h2 style={{margin:"0 0 8px",color:C.text,fontSize:22,fontWeight:800}}>Histórico</h2>
      <p style={{color:C.muted,fontSize:13,margin:"0 0 20px"}}>Registro de todas as ações dos profissionais no sistema.</p>

      {/* Filtros */}
      <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap",alignItems:"flex-end"}}>
        <div style={{flex:1,minWidth:200}}><Field label="Profissional" value={filtroPro} onChange={setFiltroPro} options={opcoesProf}/></div>
        <div style={{display:"flex",gap:6,alignItems:"flex-end",paddingBottom:14}}>
          {[
            {value:"todos",label:"Tudo"},
            {value:"reservas",label:"🟢 Reservas"},
            {value:"cancelamentos",label:"🔴 Cancelamentos"},
            {value:"edicoes",label:"🔵 Edições"},
          ].map(op=>(
            <button key={op.value} onClick={()=>setFiltroTipo(op.value)}
              style={{padding:"8px 14px",border:`1px solid ${filtroTipo===op.value?C.accent:C.border}`,borderRadius:8,background:filtroTipo===op.value?C.accentLight:C.white,color:filtroTipo===op.value?C.accent:C.textMid,cursor:"pointer",fontFamily:"inherit",fontWeight:filtroTipo===op.value?700:500,fontSize:13}}>
              {op.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log unificado */}
      <Card>
        {listaFiltrada.length===0&&<p style={{color:C.muted,margin:0,fontSize:14}}>Nenhuma atividade encontrada.</p>}
        {listaFiltrada.map(h=>{
          const ts=getTimestamp(h);
          const nomeUser=h.userName||users.find(u=>u.uid===h.userId)?.nome||"—";
          return(
            <div key={h.id} style={{display:"flex",gap:12,padding:"12px 0",borderBottom:`1px solid ${C.border}`}}>
              <DotColor tipo={h.tipo}/>
              <div style={{flex:1,minWidth:0}}>
                {/* Linha 1: badge + nome + timestamp */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <TipoBadge tipo={h.tipo}/>
                    <span style={{fontSize:13,fontWeight:600,color:C.text}}>{nomeUser}</span>
                  </div>
                  <span style={{fontSize:11,color:C.muted,whiteSpace:"nowrap"}}>🕐 {fmtDtHr(ts)}</span>
                </div>

                {/* Linha 2: detalhes */}
                {h.tipo==="criacao"&&(
                  <div style={{fontSize:13,color:C.textMid}}>
                    <strong>{fmt(h.date)}</strong> · {h.horaInicio}–{h.horaFim} · <strong>{getSalaLabel(h.sala)}</strong>
                    <span style={{
                      marginLeft:8,fontSize:12,fontWeight:600,
                      color:h.recorrencia==="unica"?C.muted:C.fixo,
                      background:h.recorrencia==="unica"?C.surfaceAlt:C.fixoLight,
                      borderRadius:4,padding:"1px 7px"
                    }}>
                      {h.recorrencia==="semanal"?"↻ Semanal":h.recorrencia==="quinzenal"?"↻ Quinzenal":"Avulsa"}
                      {h.recorrencia!=="unica"&&h.totalGeradas>1&&` · ${h.totalGeradas} reservas`}
                    </span>
                  </div>
                )}

                {h.tipo==="cancelamento"&&(
                  <div style={{fontSize:13,color:C.textMid}}>
                    <strong>{fmt(h.date)}</strong> · {h.horaInicio}–{h.horaFim} · <strong>{getSalaLabel(h.sala)}</strong>
                    {h.escopo&&h.escopo!=="somente"&&(
                      <span style={{color:C.warning,marginLeft:6,fontSize:12}}>
                        ({h.escopo==="proximos"?"este e seguintes":"todos da série"})
                      </span>
                    )}
                  </div>
                )}

                {h.tipo==="edicao"&&(
                  <div style={{fontSize:13,color:C.textMid}}>
                    {/* Mostra cada tipo de mudança detectada */}
                    {(()=>{
                      const mods=h.mudancas?h.mudancas.split(","):["data","horario","sala"];
                      const linhas=[];
                      const modLabel={
                        presencial:"🏢 Presencial",online:"💻 Online",
                        unica:"Avulsa",semanal:"Semanal",quinzenal:"Quinzenal"
                      };
                      if(mods.includes("data")||mods.includes("horario")||(!h.mudancas)){
                        linhas.push(
                          <div key="dh">
                            <strong>{fmt(h.antesDate||h.antes?.date)}</strong> {h.antesInicio||h.antes?.horaInicio}–{h.antesFim||h.antes?.horaFim}
                            <span style={{color:C.accent,margin:"0 6px",fontWeight:700}}>→</span>
                            <strong>{fmt(h.depoisDate||h.depois?.date)}</strong> {h.depoisInicio||h.depois?.horaInicio}–{h.depoisFim||h.depois?.horaFim}
                          </div>
                        );
                      }
                      if(mods.includes("sala")){
                        linhas.push(
                          <div key="sala" style={{marginTop:2}}>
                            Sala: <strong>{getSalaLabel(h.antesSala||h.antes?.sala)}</strong>
                            <span style={{color:C.accent,margin:"0 6px",fontWeight:700}}>→</span>
                            <strong>{getSalaLabel(h.depoisSala||h.depois?.sala)}</strong>
                          </div>
                        );
                      }
                      if(mods.includes("modalidade")){
                        linhas.push(
                          <div key="mod" style={{marginTop:2}}>
                            Modalidade: <strong>{modLabel[h.antesModalidade]||h.antesModalidade}</strong>
                            <span style={{color:C.accent,margin:"0 6px",fontWeight:700}}>→</span>
                            <strong>{modLabel[h.depoisModalidade]||h.depoisModalidade}</strong>
                          </div>
                        );
                      }
                      if(mods.includes("recorrencia")||(h.antesRecorrencia&&h.depoisRecorrencia&&h.antesRecorrencia!==h.depoisRecorrencia)){
                        const rLabel={unica:"Avulsa (não se repete)",semanal:"Semanalmente",quinzenal:"Quinzenalmente"};
                        linhas.push(
                          <div key="rec" style={{marginTop:2,background:C.fixoLight,borderRadius:6,padding:"4px 8px",display:"inline-flex",alignItems:"center",gap:6}}>
                            <span style={{color:C.fixo,fontWeight:600}}>↻ Recorrência:</span>
                            <strong style={{color:C.text}}>{rLabel[h.antesRecorrencia]||h.antesRecorrencia||"Avulsa"}</strong>
                            <span style={{color:C.accent,fontWeight:700}}>→</span>
                            <strong style={{color:C.text}}>{rLabel[h.depoisRecorrencia]||h.depoisRecorrencia||"Avulsa"}</strong>
                          </div>
                        );
                      }
                      if(linhas.length===0){
                        linhas.push(
                          <div key="gen" style={{color:C.muted,fontStyle:"italic"}}>
                            Edição realizada
                          </div>
                        );
                      }
                      return linhas;
                    })()}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}



function FinanceiroView({reservas,lancamentos,setLancamentos,despesas,setDespesas,config,carregarIntervalo}){
  const[mes,setMes]=useState(new Date().getMonth());
  const[ano,setAno]=useState(new Date().getFullYear());
  const[modal,setModal]=useState(false);
  const[editandoDespesa,setEditandoDespesa]=useState(null);
  const[form,setForm]=useState({nome:"",valor:"",categoria:"Aluguel",tipo:"fixa",diaVencimento:"18",vencimento:"",pago:false,observacao:""});

  const CATEGORIAS=["Aluguel","Água / Luz / Gás","Cartão de crédito","Internet","Material","Manutenção","Outros"];

  const mesStr=`${ano}-${String(mes+1).padStart(2,"0")}`;
  const{carregando:carregandoMes,erroCarga:erroMes}=useIntervalo(carregarIntervalo,`${mesStr}-01`,`${mesStr}-31`);
  const navMes=(dir)=>{
    if(dir===-1&&mes===0){setMes(11);setAno(a=>a-1);}
    else if(dir===1&&mes===11){setMes(0);setAno(a=>a+1);}
    else setMes(m=>m+dir);
  };

  // Entradas do mês (reservas pagas)
  const reservasMes=reservas.filter(r=>r.date?.slice(0,7)===mesStr||(r.modo==="mensal"&&r.mesMensal===mesStr));
  const entradasPagas=reservasMes.filter(r=>r.pago).reduce((s,r)=>s+Number(r.valor||0),0);
  const entradasPendentes=reservasMes.filter(r=>!r.pago).reduce((s,r)=>s+Number(r.valor||0),0);
  const multasMes=lancamentos.filter(l=>l.date?.slice(0,7)===mesStr||l.criadoEm?.slice(0,7)===mesStr);
  const multasPagas=multasMes.filter(l=>l.pago).reduce((s,l)=>s+Number(l.valor||0),0);
  const totalEntradas=entradasPagas+multasPagas;

  // Despesas do mês
  const despesasMes=despesas.filter(d=>{
    if(d.tipo==="fixa"){
      // Despesa fixa: aparece em todo mês com vencimento no dia configurado
      return true;
    }
    return d.vencimento?.slice(0,7)===mesStr;
  }).map(d=>{
    if(d.tipo==="fixa"){
      // Gera vencimento do mês atual
      const dia=String(d.diaVencimento||1).padStart(2,"0");
      return{...d,vencimentoMes:`${mesStr}-${dia}`,pagoMes:d.pagoMeses?.[mesStr]||false};
    }
    return{...d,vencimentoMes:d.vencimento,pagoMes:d.pago||false};
  });

  const totalSaidas=despesasMes.reduce((s,d)=>s+Number(d.valor||0),0);
  const saidasPagas=despesasMes.filter(d=>d.pagoMes).reduce((s,d)=>s+Number(d.valor||0),0);
  const saldo=totalEntradas-saidasPagas;

  // Alertas: vencendo em 7 dias
  const hoje=today();
  const em7=addDays(hoje,7);
  const alertas=despesasMes.filter(d=>!d.pagoMes&&d.vencimentoMes>=hoje&&d.vencimentoMes<=em7);
  const vencidas=despesasMes.filter(d=>!d.pagoMes&&d.vencimentoMes<hoje);

  const togglePagoDespesa=async(desp)=>{
    if(desp.tipo==="fixa"){
      const pagoMeses={...desp.pagoMeses,[mesStr]:!desp.pagoMes};
      await setDoc(doc(db,"despesas",desp.id),{...desp,pagoMeses});
      setDespesas(prev=>prev.map(d=>d.id===desp.id?{...d,pagoMeses}:d));
    } else {
      const u={...desp,pago:!desp.pago};
      await setDoc(doc(db,"despesas",desp.id),u);
      setDespesas(prev=>prev.map(d=>d.id===desp.id?u:d));
    }
  };

  const abrirNova=()=>{
    setEditandoDespesa(null);
    setForm({nome:"",valor:"",categoria:"Aluguel",tipo:"fixa",diaVencimento:"18",vencimento:"",pago:false,observacao:""});
    setModal(true);
  };

  const abrirEditar=(d)=>{
    setEditandoDespesa(d);
    setForm({nome:d.nome,valor:String(d.valor||""),categoria:d.categoria||"Aluguel",tipo:d.tipo||"fixa",diaVencimento:String(d.diaVencimento||"18"),vencimento:d.vencimento||"",pago:d.pago||false,observacao:d.observacao||""});
    setModal(true);
  };

  const salvar=async()=>{
    const dados={
      nome:form.nome,valor:Number(form.valor)||0,categoria:form.categoria,
      tipo:form.tipo,diaVencimento:form.tipo==="fixa"?Number(form.diaVencimento):null,
      vencimento:form.tipo==="variavel"?form.vencimento:null,
      pago:form.tipo==="variavel"?form.pago:false,
      observacao:form.observacao,criadoEm:new Date().toISOString()
    };
    if(editandoDespesa){
      await setDoc(doc(db,"despesas",editandoDespesa.id),cleanObj({...editandoDespesa,...dados}));
    } else {
      await setDoc(doc(db,"despesas",uid()),cleanObj(dados));
    }
    setModal(false);
  };

  const excluirDespesa=async(id)=>{
    if(window.confirm("Excluir esta despesa?"))await deleteDoc(doc(db,"despesas",id));
  };

  return(
    <div>
      <h2 style={{margin:"0 0 8px",color:C.text,fontSize:22,fontWeight:800}}>Financeiro</h2>
      {carregandoMes&&<div style={{fontSize:12,color:C.muted,marginBottom:8}}>⏳ Carregando dados do mês...</div>}
      {erroMes&&<div style={{background:C.dangerLight,color:C.danger,borderRadius:8,padding:"6px 10px",fontSize:12,marginBottom:8}}>{erroMes}</div>}
      <p style={{color:C.muted,fontSize:13,margin:"0 0 20px"}}>Fluxo de caixa da clínica — entradas e saídas.</p>

      {/* Navegação por mês */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20,background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 20px"}}>
        <button onClick={()=>navMes(-1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>←</button>
        <div style={{textAlign:"center"}}>
          <div style={{fontWeight:800,color:C.text,fontSize:17}}>{MONTH_FULL[mes]} {ano}</div>
        </div>
        <button onClick={()=>navMes(1)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.accent,fontWeight:700,padding:"0 8px"}}>→</button>
      </div>

      {/* Alertas */}
      {vencidas.length>0&&(
        <div style={{background:C.dangerLight,border:`1px solid ${C.danger}44`,borderRadius:10,padding:"12px 16px",marginBottom:16}}>
          <div style={{fontWeight:700,color:C.danger,marginBottom:6}}>🚨 {vencidas.length} despesa{vencidas.length>1?"s":""} vencida{vencidas.length>1?"s":""}</div>
          {vencidas.map(d=><div key={d.id} style={{fontSize:13,color:C.danger}}>{d.nome} — {fmtR(d.valor)} (venceu em {fmt(d.vencimentoMes)})</div>)}
        </div>
      )}
      {alertas.length>0&&(
        <div style={{background:C.warningLight,border:`1px solid ${C.warning}44`,borderRadius:10,padding:"12px 16px",marginBottom:16}}>
          <div style={{fontWeight:700,color:C.warning,marginBottom:6}}>⚠️ Vencendo nos próximos 7 dias</div>
          {alertas.map(d=><div key={d.id} style={{fontSize:13,color:C.warning}}>{d.nome} — {fmtR(d.valor)} (vence em {fmt(d.vencimentoMes)})</div>)}
        </div>
      )}

      {/* Cards resumo */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12,marginBottom:24}}>
        <Stat label="Entradas pagas" value={fmtR(totalEntradas)} color={C.success}/>
        <Stat label="A receber" value={fmtR(entradasPendentes)} color={C.textMid}/>
        <Stat label="Saídas" value={fmtR(totalSaidas)} color={C.danger}/>
        <Stat label="Saídas pagas" value={fmtR(saidasPagas)} color={C.textMid}/>
        <Stat label="Saldo" value={fmtR(saldo)} color={saldo>=0?C.success:C.danger} sub={saldo>=0?"✓ Positivo":"⚠️ Negativo"}/>
      </div>

      {/* Despesas */}
      <Card>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{margin:0,color:C.text,fontSize:15,fontWeight:700}}>💸 Despesas — {MONTH_FULL[mes]}</h3>
          <Btn small onClick={abrirNova}>+ Nova despesa</Btn>
        </div>

        {despesasMes.length===0&&<p style={{color:C.muted,margin:0,fontSize:14}}>Nenhuma despesa cadastrada.</p>}

        {/* Agrupa por categoria */}
        {CATEGORIAS.filter(cat=>despesasMes.some(d=>d.categoria===cat)).map(cat=>(
          <div key={cat} style={{marginBottom:16}}>
            <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>{cat}</div>
            {despesasMes.filter(d=>d.categoria===cat).map(d=>(
              <div key={d.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderTop:`1px solid ${C.border}`,flexWrap:"wrap"}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:600,color:C.text}}>{d.nome}</div>
                  <div style={{fontSize:12,color:C.muted}}>
                    {d.tipo==="fixa"?`Fixa · vence dia ${d.diaVencimento} de cada mês`:`Variável · vence ${fmt(d.vencimentoMes)}`}
                    {d.observacao&&<span> · {d.observacao}</span>}
                  </div>
                </div>
                <span style={{fontSize:15,fontWeight:800,color:C.text,flexShrink:0}}>{fmtR(d.valor)}</span>
                <button onClick={()=>togglePagoDespesa(d)} style={{background:d.pagoMes?C.successLight:C.warningLight,color:d.pagoMes?C.success:C.warning,border:`1px solid ${d.pagoMes?C.success:C.warning}44`,borderRadius:6,padding:"4px 10px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>
                  {d.pagoMes?"✓ Pago":"Pendente"}
                </button>
                <Btn variant="ghost" small onClick={()=>abrirEditar(d)}>✏️</Btn>
                <Btn variant="danger" small onClick={()=>excluirDespesa(d.id)}>✕</Btn>
              </div>
            ))}
          </div>
        ))}

        {/* Linha de total */}
        {despesasMes.length>0&&(
          <div style={{display:"flex",justifyContent:"space-between",padding:"12px 0",borderTop:`2px solid ${C.border}`,marginTop:8}}>
            <span style={{fontWeight:700,color:C.text}}>Total despesas</span>
            <span style={{fontWeight:800,color:C.danger,fontSize:16}}>{fmtR(totalSaidas)}</span>
          </div>
        )}
      </Card>

      {/* Entradas resumidas */}
      <Card style={{marginTop:16}}>
        <h3 style={{margin:"0 0 14px",color:C.text,fontSize:15,fontWeight:700}}>💰 Entradas — {MONTH_FULL[mes]}</h3>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:14,color:C.textMid}}>Reservas pagas</span>
            <span style={{fontSize:14,fontWeight:700,color:C.success}}>{fmtR(entradasPagas)}</span>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:14,color:C.textMid}}>Multas recebidas</span>
            <span style={{fontSize:14,fontWeight:700,color:C.success}}>{fmtR(multasPagas)}</span>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:14,color:C.muted}}>Reservas pendentes (a receber)</span>
            <span style={{fontSize:14,fontWeight:600,color:C.muted}}>{fmtR(entradasPendentes)}</span>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderTop:`2px solid ${C.border}`}}>
            <span style={{fontWeight:700,color:C.text}}>Total entradas pagas</span>
            <span style={{fontWeight:800,color:C.success,fontSize:16}}>{fmtR(totalEntradas)}</span>
          </div>
        </div>
      </Card>

      {/* Modal nova/editar despesa */}
      {modal&&(
        <Modal title={editandoDespesa?"Editar Despesa":"Nova Despesa"} onClose={()=>setModal(false)}>
          <Field label="Nome da despesa *" value={form.nome} onChange={v=>setForm(f=>({...f,nome:v}))} placeholder="Ex: Aluguel, Conta de luz..."/>
          <Field label="Valor (R$) *" type="number" value={form.valor} onChange={v=>setForm(f=>({...f,valor:v}))}/>
          <Field label="Categoria" value={form.categoria} onChange={v=>setForm(f=>({...f,categoria:v}))} options={CATEGORIAS.map(c=>({value:c,label:c}))}/>
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:C.textMid,marginBottom:8,fontWeight:600}}>Tipo</label>
            <div style={{display:"flex",gap:8}}>
              {[["fixa","📅 Fixa (todo mês)"],["variavel","📌 Variável (única)"]].map(([v,l])=>(
                <button key={v} onClick={()=>setForm(f=>({...f,tipo:v}))} style={{flex:1,padding:"9px",border:`2px solid ${form.tipo===v?C.accent:C.border}`,borderRadius:10,background:form.tipo===v?C.accentLight:C.white,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,color:form.tipo===v?C.accent:C.textMid}}>{l}</button>
              ))}
            </div>
          </div>
          {form.tipo==="fixa"&&<Field label="Dia de vencimento (todo mês)" type="number" value={form.diaVencimento} onChange={v=>setForm(f=>({...f,diaVencimento:v}))} helper="Ex: 18 = vence todo dia 18"/>}
          {form.tipo==="variavel"&&<Field label="Data de vencimento" type="date" value={form.vencimento} onChange={v=>setForm(f=>({...f,vencimento:v}))}/>}
          <Field label="Observação" value={form.observacao} onChange={v=>setForm(f=>({...f,observacao:v}))} placeholder="Opcional..."/>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn variant="secondary" onClick={()=>setModal(false)}>Cancelar</Btn>
            <Btn onClick={salvar}>{editandoDespesa?"Salvar":"Cadastrar"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function App(){
  const[authUser,setAuthUser]=useState(undefined);
  const[userProfile,setUserProfile]=useState(null);
  const[reservas,setReservasState]=useState([]);
  // Espelho síncrono da lista: permite que funções assíncronas leiam sempre a versão mais recente
  const reservasRef=useRef([]);
  const setReservas=useCallback((upd)=>{
    const novo=typeof upd==="function"?upd(reservasRef.current):upd;
    reservasRef.current=novo;
    setReservasState(novo);
  },[]);
  const janelaRef=useRef({ini:null,fim:null}); // período de datas já carregado (inclusive)
  const filaRef=useRef(Promise.resolve());    // serializa as buscas para não duplicar leituras
  const[histOk,setHistOk]=useState(false);
  const[despOk,setDespOk]=useState(false);
  const[erroGeral,setErroGeral]=useState("");
  const[tentativa,setTentativa]=useState(0);
  const[users,setUsers]=useState([]);
  const[lancamentos,setLancamentos]=useState([]);
  const[historico,setHistorico]=useState([]);
  const[despesas,setDespesas]=useState([]);
  const[config,setConfig]=useState(DEFAULT_CONFIG);
  const[view,setView]=useState("dashboard");
  const[loadingData,setLoadingData]=useState(true);

  useEffect(()=>{
    const unsub=auth.onAuthStateChanged(async user=>{
      setAuthUser(user);
      if(user){
        const snap=await getDoc(doc(db,"users",user.uid));
        if(snap.exists())setUserProfile({uid:user.uid,...snap.data()});
        else setUserProfile({uid:user.uid,email:user.email,nome:user.displayName||user.email,role:"professional"});
      } else {
        setUserProfile(null);
      }
    });
    return unsub;
  },[]);

  // Garante que as reservas entre ini e fim (AAAA-MM-DD, inclusive) estão carregadas.
  // Devolve sempre a lista completa e atualizada.
  const carregarIntervalo=useCallback((ini,fim)=>{
    const exec=async()=>{
      const j=janelaRef.current;
      if(!j.ini)return reservasRef.current;
      const col=collection(db,"reservas");
      const consultas=[];
      if(ini<j.ini)consultas.push(query(col,where("date",">=",ini),where("date","<",j.ini)));
      if(fim>j.fim)consultas.push(query(col,where("date",">",j.fim),where("date","<=",fim)));
      if(consultas.length===0)return reservasRef.current;
      const lotes=await Promise.all(consultas.map(buscarReservas));
      setReservas(prev=>mesclarReservas(lotes.flat(),prev)); // o que já está na tela prevalece
      janelaRef.current={ini:ini<j.ini?ini:j.ini,fim:fim>j.fim?fim:j.fim};
      return reservasRef.current;
    };
    const p=filaRef.current.then(exec);
    filaRef.current=p.catch(()=>{});
    return p;
  },[setReservas]);

  // Carrega todo o histórico de reservas de um profissional (ações de gestor que precisam do passado)
  const carregarReservasDoUsuario=useCallback((uidUser)=>{
    const p=filaRef.current.then(async()=>{
      if(!uidUser)return reservasRef.current;
      const docs=await buscarReservas(query(collection(db,"reservas"),where("userId","==",uidUser)));
      setReservas(prev=>mesclarReservas(docs,prev));
      return reservasRef.current;
    });
    filaRef.current=p.catch(()=>{});
    return p;
  },[setReservas]);

  useEffect(()=>{
    if(!authUser||!userProfile)return;
    let cancelado=false;
    const gestor=userProfile.role==="manager";
    const carregar=async()=>{
      try{
        setErroGeral("");
        setLoadingData(true);
        // Janela inicial: 2 meses para trás e 7 meses para frente (séries vão até 6 meses)
        const hoje=today();
        const ini=addMonths(hoje.slice(0,7)+"-01",-2);
        const fim=addMonths(hoje,7);
        const col=collection(db,"reservas");
        const[resJanela,usrs,lanc,cfgSnap,extras]=await Promise.all([
          buscarReservas(query(col,where("date",">=",ini),where("date","<=",fim))),
          gestor?fetchCollection("users"):Promise.resolve([{...userProfile,id:userProfile.uid}]),
          // gestor vê tudo; profissional só os próprios lançamentos
          gestor?fetchCollection("lancamentos"):comTimeout(getDocs(query(collection(db,"lancamentos"),where("userId","==",userProfile.uid)))).then(s=>s.docs.map(d=>({id:d.id,...d.data()}))),
          getDoc(doc(db,"config","main")),
          // gestor: reservas "mensal" (podem ter data fora do mês); profissional: todo o histórico dele (tela Pendências)
          buscarReservas(gestor?query(col,where("modo","==","mensal")):query(col,where("userId","==",userProfile.uid))),
        ]);
        if(cancelado)return;
        janelaRef.current={ini,fim};
        setReservas(mesclarReservas(resJanela,extras));
        setUsers(usrs);
        setLancamentos(lanc);
        if(cfgSnap.exists())setConfig(cfgSnap.data());
        setLoadingData(false);
      }catch(e){
        console.error(e);
        if(!cancelado)setErroGeral(msgErro(e));
      }
    };
    carregar();
    return()=>{cancelado=true;};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[authUser,userProfile?.uid,userProfile?.role,tentativa]);

  // Histórico e despesas só são baixados quando o gestor abre a tela correspondente
  useEffect(()=>{
    if(!userProfile||userProfile.role!=="manager")return;
    if(view==="historico"&&!histOk){
      fetchCollection("historico").then(h=>{setHistorico(h);setHistOk(true);}).catch(e=>setErroGeral(msgErro(e)));
    }
    if(view==="financeiro"&&!despOk){
      fetchCollection("despesas").then(d=>{setDespesas(d);setDespOk(true);}).catch(e=>setErroGeral(msgErro(e)));
    }
  },[view,userProfile,histOk,despOk]);

  useEffect(()=>{
    if(userProfile)setView(userProfile.role==="manager"?"dashboard":"inicio");
  },[userProfile]);

  const isManager=userProfile?.role==="manager";

  if(authUser===undefined)return<div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontFamily:"system-ui"}}>Carregando...</div>;
  if(!authUser||!userProfile)return<LoginScreen onLogin={()=>{}}/>;
  if(loadingData&&erroGeral)return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"system-ui",padding:24}}>
      <div style={{maxWidth:420,textAlign:"center"}}>
        <div style={{fontSize:16,fontWeight:700,color:C.danger,marginBottom:8}}>Não foi possível carregar os dados</div>
        <div style={{fontSize:14,color:C.textMid,marginBottom:16}}>{erroGeral}</div>
        <Btn onClick={()=>setTentativa(t=>t+1)}>Tentar de novo</Btn>
      </div>
    </div>
  );
  if(loadingData)return<div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontFamily:"system-ui"}}>Carregando dados...</div>;
  const telaCarregando=<div style={{padding:40,textAlign:"center",color:C.muted,fontSize:14}}>Carregando...</div>;

  const navManager=[{id:"dashboard",icon:"📊",label:"Dashboard"},{id:"agenda",icon:"📅",label:"Agenda"},{id:"cobrancas",icon:"💰",label:"Cobranças"},{id:"ocupacao",icon:"📈",label:"Ocupação"},{id:"financeiro",icon:"💵",label:"Financeiro"},{id:"historico",icon:"📋",label:"Histórico"},{id:"profissionais",icon:"👥",label:"Profissionais"},{id:"configuracoes",icon:"⚙️",label:"Config"}];
  const navPro=[{id:"inicio",icon:"🏠",label:"Início"},{id:"agenda",icon:"📅",label:"Reservar"},{id:"pendencias",icon:"💰",label:"Pendências"}];
  const navItems=isManager?navManager:navPro;
  const isMobile=window.innerWidth<768;

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"system-ui,-apple-system,sans-serif"}}>
      {/* Header mobile e desktop */}
      <div style={{background:"#2C3E2D",padding:"12px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 8px #00000033"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <img src={LOGO_AMARELO} alt="Casa Aquarela" style={{width:36,height:36,objectFit:"contain",borderRadius:8,background:"#fff"}}/>
          <span style={{fontWeight:800,color:"#fff",fontSize:15}}>{config.nomeClinica}</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:12,color:"#ffffffcc"}}>{userProfile?.nome?.split(" ")[0]||userProfile?.email?.split("@")[0]}</span>
          <button onClick={()=>signOut(auth)} style={{fontSize:12,color:"#fff",background:"#ffffff22",border:"1px solid #ffffff44",borderRadius:6,cursor:"pointer",fontFamily:"inherit",padding:"4px 10px",fontWeight:600}}>Sair</button>
        </div>
      </div>

      {/* Nav horizontal */}
      <div style={{background:C.white,borderBottom:`1px solid ${C.border}`,overflowX:"auto",whiteSpace:"nowrap",boxShadow:"0 1px 4px #00000011"}}>
        <div style={{display:"inline-flex",padding:"0 8px"}}>
          {navItems.map(item=>{const active=view===item.id;return(
            <button key={item.id} onClick={()=>setView(item.id)} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"12px 14px",background:"transparent",border:"none",borderBottom:`3px solid ${active?C.accent:"transparent"}`,cursor:"pointer",color:active?C.accent:C.textMid,fontFamily:"inherit",fontSize:13,fontWeight:active?700:500,whiteSpace:"nowrap"}}>
              <span>{item.icon}</span><span>{item.label}</span>
            </button>
          );})}
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{padding:"12px 12px",maxWidth:900,margin:"0 auto"}}>
        {view==="dashboard"&&isManager&&<DashboardView reservas={reservas} setReservas={setReservas} lancamentos={lancamentos} users={users} setUsers={setUsers} config={config} carregarIntervalo={carregarIntervalo}/>}
        {erroGeral&&<div style={{background:C.dangerLight,color:C.danger,border:`1px solid ${C.danger}33`,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:12}}>{erroGeral}</div>}
        {view==="inicio"&&!isManager&&<InicioProView userProfile={userProfile} reservas={reservas} lancamentos={lancamentos} config={config} irParaAgenda={()=>setView("agenda")} irParaPendencias={()=>setView("pendencias")}/>}
        {view==="agenda"&&<AgendaView reservas={reservas} setReservas={setReservas} users={users} userProfile={userProfile} config={config} isManager={isManager} carregarIntervalo={carregarIntervalo} carregarReservasDoUsuario={carregarReservasDoUsuario}/>}
        {view==="ocupacao"&&isManager&&<OcupacaoView reservas={reservas} config={config} carregarIntervalo={carregarIntervalo}/>}
        {view==="cobrancas"&&isManager&&<CobrancasView reservas={reservas} setReservas={setReservas} lancamentos={lancamentos} setLancamentos={setLancamentos} users={users} setUsers={setUsers} config={config} carregarIntervalo={carregarIntervalo}/>}
        {view==="pendencias"&&!isManager&&<PendenciasView userProfile={userProfile} reservas={reservas} lancamentos={lancamentos} config={config}/>}
        {view==="financeiro"&&isManager&&(despOk?<FinanceiroView reservas={reservas} lancamentos={lancamentos} despesas={despesas} setDespesas={setDespesas} lancamentosAll={lancamentos} setLancamentos={setLancamentos} config={config} carregarIntervalo={carregarIntervalo}/>:telaCarregando)}
        {view==="historico"&&isManager&&(histOk?<HistoricoView historico={historico} users={users} reservas={reservas}/>:telaCarregando)}
        {view==="profissionais"&&isManager&&<ProfissionaisView users={users} setUsers={setUsers} reservas={reservas} setReservas={setReservas} carregarIntervalo={carregarIntervalo} carregarReservasDoUsuario={carregarReservasDoUsuario} config={config}/>}
        {view==="configuracoes"&&isManager&&<ConfigView config={config} setConfig={setConfig}/>}
      </div>
    </div>
  );
}
