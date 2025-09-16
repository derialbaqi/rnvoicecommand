import React, { Component } from 'react';
import { View, Text, Image, TouchableHighlight, StyleSheet } from 'react-native';
import Voice from '@react-native-voice/voice';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      pitch: '',
      error: '',
      instruction: '',
      results: [],
      light: false,
    };
    Voice.onSpeechStart = this.onSpeechStart;
    Voice.onSpeechEnd = this.onSpeechEnd;
    Voice.onSpeechError = this.onSpeechError;
    Voice.onSpeechResults = this.onSpeechResults;
    Voice.onSpeechVolumeChanged = this.onSpeechVolumeChanged;
  }

  componentWillUnmount() {
    Voice.destroy().then(Voice.removeAllListeners);
  }

  onSpeechStart = (e) => {
    console.log('onSpeechStart: ', e);
    this.setState({
      instruction: 'Mulai Mengucapkan Kata',
    });
  };

  onSpeechEnd = (e) => {
    console.log('onSpeechEnd: ', e);
    this.setState({
      instruction: 'Selesai',
    });
  };

  onSpeechError = (e) => {
    console.log('onSpeechError: ', e);
    this.setState({
      error: JSON.stringify(e.error),
    });
  };

  onSpeechResults = (e) => {
    console.log('onSpeechResults: ', e);
    this.setState({
      results: e.value,
    });
    e.value.map((result) => {
      if(result.toLowerCase() === 'light on'){
        this.setState({
          light: true,
        });
        this._callApiSmarthome("on");
      }
      if(result.toLowerCase() === 'light off'){
        this.setState({
          light: false,
        });
       this. _callApiSmarthome("off");
      }
    });
  };

  onSpeechVolumeChanged = (e) => {
    console.log('onSpeechVolumeChanged: ', e);
    this.setState({
      pitch: e.value.toFixed(2),
    });
  };

  _startRecognition = async () => {
    try {
      this.setState({
        pitch: '',
        error: '',
        instruction: '',
        results: [],
      });
      await Voice.start('id-ID');
    } catch (e) {
      console.error(e);
    }
  };

  _resetRecognition = async () => {
    try {
      await Voice.destroy();
      this.setState({
        pitch: '',
        error: '',
        instruction: '',
        results: [],
        light: false,
      });
    } catch (e) {
      console.error(e);
    }
  };

  _callApiSmarthome = async (command) => {
    try {
        const response = await fetch('https://api.cv-dds.com/iot/smarthome/lampu?status=' + command, {method: 'GET'});
        const data = await response.json();
        console.log(data);
    } catch (error) {
        console.error(error);
    }
  }

  render() {
    return (
      <View style={styles.container}>
        <Text style={styles.titleapp}>SMART HOME VOICE COMMAND</Text>
        {
          this.state.light ? 
          <Image style={styles.image} source={require('./assets/light_on.png')} /> 
        :
          <Image style={styles.image} source={require('./assets/light_off.png')} />
        }
        <Text style={styles.text}>{`Instruction: ${this.state.instruction}`}</Text>
        <Text style={styles.text}>{`Pitch: ${this.state.pitch}`}</Text>
        <Text style={styles.text}>{`Error: ${this.state.error}`}</Text>
        <Text style={styles.text}>Results:</Text>
        {this.state.results.map((result, index) => {
          return (
            <Text key={`result-${index}`} style={styles.stat}>
              {result}
            </Text>
          );
        })}
        <TouchableHighlight underlayColor="#ffffff" onPress={this._startRecognition}>
          <Image style={styles.button} source={require('./assets/button.png')} />
        </TouchableHighlight>
        <TouchableHighlight underlayColor="#ffffff" onPress={this._resetRecognition}>
          <Text style={styles.action}>Reset</Text>
        </TouchableHighlight>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  button: {
    marginTop: 20,
    marginBottom: 20,
    width: 100,
    height: 100,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  titleapp: {
    fontSize: 20,
    textAlign: 'center',
    margin: 10,
    fontWeight: 'bold'
  },
  image: {
    marginTop: 30,
    marginBottom: 30,
  },
  action: {
    textAlign: 'center',
    color: '#0000FF',
    marginVertical: 5,
    fontWeight: 'bold',
    fontSize: 20,
  },
  text: {
    textAlign: 'center',
    color: '#B0171F',
    marginBottom: 1,
  },
});

export default App;
