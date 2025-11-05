
import {Document,Page,Text,View,StyleSheet,Link} from'@react-pdf/renderer';
import {brand,money,usd} from'@/lib/pdf/theme'; import'@/lib/pdf/fonts';
const S=StyleSheet.create({
 page:{padding:30, fontFamily:'Inter', fontSize:10, color:brand.text},
 h1:{fontSize:18,fontWeight:'bold'}, h2:{fontSize:12,fontWeight:'bold',marginTop:10},
 row:{flexDirection:'row',justifyContent:'space-between'},
 table:{marginTop:6,borderWidth:1,borderColor:'#e5e7eb'},
 th:{backgroundColor:brand.zebra,fontWeight:'bold',padding:6,borderBottomWidth:1,borderColor:'#e5e7eb'},
 td:{padding:6,borderBottomWidth:1,borderColor:'#e5e7eb'}
});
export default function PdfViabilidade({d}:{d:any}){
 return(<Document>
  <Page size="A4" style={S.page} wrap>
   <View style={{alignItems:'center',marginBottom:12}}>
     <Text style={S.h1}>Análise de Viabilidade de Importação</Text>
     <Text style={{color:brand.muted}}>{d.dataGeracao}</Text>
   </View>
   <View style={S.row}><Text style={S.h2}>Resumo</Text><Text>{d.status}</Text></View>
   <View style={S.table}>
     <View style={{...S.row}}>
       <Text style={{...S.th,flex:1}}>CIF</Text>
       <Text style={{...S.th,flex:1}}>Tributos</Text>
       <Text style={{...S.th,flex:1}}>Custo total</Text>
     </View>
     <View style={{...S.row}}>
       <Text style={{...S.td,flex:1}}>{usd(d.cifUSD)}</Text>
       <Text style={{...S.td,flex:1}}>{money(d.totalTributos)}</Text>
       <Text style={{...S.td,flex:1}}>{money(d.custoTotal)}</Text>
     </View>
   </View>
   <Text style={S.h2}>Produto & NCM</Text>
   <Text>NCM {d.ncm} • {d.descricao} • {d.utrib||'—'}</Text>
   <Text>Qtd {d.qtd} • {d.kg} kg • {d.cbm} m³</Text>
   <Text style={S.h2}>Custos (USD)</Text>
   <View style={S.table}>
     <View style={S.row}><Text style={{...S.th,flex:1}}>Item</Text><Text style={{...S.th,flex:1}}>Valor</Text></View>
     {d.usd.map((r:any,i:number)=>(<View key={i} style={S.row}>
      <Text style={{...S.td,flex:1}}>{r.rotulo}</Text><Text style={{...S.td,flex:1}}>{usd(r.valor)}</Text></View>))}
   </View>
   <Text style={S.h2}>Tributos (BRL)</Text>
   <View style={S.table}>
     <View style={S.row}><Text style={{...S.th,flex:1}}>Imposto</Text><Text style={{...S.th,flex:1}}>Valor</Text></View>
     {d.brl.map((r:any,i:number)=>(<View key={i} style={S.row}>
      <Text style={{...S.td,flex:1}}>{r.rotulo}</Text><Text style={{...S.td,flex:1}}>{money(r.valor)}</Text></View>))}
   </View>
   <View style={{marginTop:8}}>
     <Text style={{color:brand.muted}}>Gerado por Importe Tech • portal.importe.tech</Text>
     <Link src="https://portal.importe.tech"><Text>abrir portal</Text></Link>
   </View>
  </Page>
 </Document>);
}
