import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, Dimensions, FlatList } from 'react-native';

import Animated, { useSharedValue, useAnimatedStyle, useAnimatedScrollHandler, interpolate } from 'react-native-reanimated';

import axios from 'axios';

const { width } = Dimensions.get("screen");
const imageWidth = width * 0.7;
const imageHeight = imageHeight * 1.76;
const spacing = 12;



function Photo({ item, index, scrollX }) {
  const stylez = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(scrollX.value, [index - 1, index, index + 1], [1.6, 1, 1.6])
        },
        {
          rotate: `${interpolate(scrollX.value, [index - 1, index, index + 1], [15, 1, -15])}`
        }
      ]
    }
  })

  return (
    <View style={{ width: imageWidth, height: imageHeight, overflow: 'hidden' }}>
      <Animated.Image source={[{ uri: item.src.large }, stylez]} />
    </View>
  )
}



export default function App() {
  const [data, setData] = useState({ photos: [] });

  const scrollX = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((e) => {

    scrollX.value = e.contentOffset.x / (imageWidth + spacing);
  })


  useEffect(() => {
    fetchData();
  }, [])

  const fetchData = async () => {
    try {
      const res = await axios.get(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent('mobile wallpaper')}&orientation=portrait`,
        {
          headers: { Authorization: 'KVmt75iqhNwSXOZaH4uIWf5EdkItUqdAxocF0VYQoncfJWpl71P0RUiC' }
        });
      setData(res.data);
      console.log(res.data)
    } catch (error) {
      console.log("erro ao buscar as imagens", error)
    }
  }

  if (data.photos.length === 0) {
    return (
      <View styles={styles.container}>
        <Text>Carregando...</Text>
      </View>
    )
  }
  return (
    <View style={styles.container}>
      <FlatList data={data.photos}
        keyExtractor={(item) => String(item.id)}
        horizontal
        style={{ flexGrow: 0 }}
        snapToInterval={imageHeight + spacing}
        decelerationRate={"fast"}
        contentContainerStyle={{
          gap: spacing,
          paddingHorizontal: (width - imageWidth) / 2
        }}
        renderItem={({ item, index }) => <Photo item={item} index={index} scrollX={scrollX} />}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
      />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
