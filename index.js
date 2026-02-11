import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import soap from 'soap';
import http from 'http';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// REST
app.get('/api/hola', (req, res) => {
  res.json({ mensaje: "Hola desde Vercel REST" });
});

app.post('/api/sumar', (req, res) => {
  const { a, b } = req.body;
  res.json({ resultado: a + b });
});

// SOAP
const xml = `
<definitions name="CalculadoraService"
             targetNamespace="http://localhost/soap"
             xmlns="http://schemas.xmlsoap.org/wsdl/"
             xmlns:tns="http://localhost/soap"
             xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/">

  <message name="SumarRequest">
    <part name="a" type="xsd:int"/>
    <part name="b" type="xsd:int"/>
  </message>

  <message name="SumarResponse">
    <part name="resultado" type="xsd:int"/>
  </message>

  <portType name="CalculadoraPortType">
    <operation name="sumar">
      <input message="tns:SumarRequest"/>
      <output message="tns:SumarResponse"/>
    </operation>
  </portType>

  <binding name="CalculadoraBinding" type="tns:CalculadoraPortType">
    <soap:binding style="rpc"
                  transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="sumar">
      <soap:operation soapAction="sumar"/>
      <input><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></input>
      <output><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></output>
    </operation>
  </binding>

  <service name="CalculadoraService">
    <port name="CalculadoraPort" binding="tns:CalculadoraBinding">
      <soap:address location="https://TU-PROYECTO.vercel.app/soap"/>
    </port>
  </service>
</definitions>
`;

const servicio = {
  CalculadoraService: {
    CalculadoraPort: {
      sumar(args) {
        return { resultado: parseInt(args.a) + parseInt(args.b) };
      }
    }
  }
};

const server = http.createServer(app);
soap.listen(server, '/soap', servicio, xml);

export default app;

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Server ready"));
