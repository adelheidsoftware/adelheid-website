---
title: "Why We're Creating Our Own WebP and AVIF Library"
pubDate: 2026-12-01T06:27:00
timeZone: "America/New_York"
summary: "Adelkrieg needed to read and write WebP and AVIF images on a Java server. Here's why we ended up writing the library ourselves."
author: "Aaron Yoder"
authorTitle: ""
tags: ["development", "adelkrieg", "backend", "java"]
---

In this blog post, we talk about why we decided to write our own WebP and AVIF library in pure Java, what we wanted out of it, and what it has cost us along the way. It's also the story of how something as simple as profile pictures led to us writing a video decoder from scratch.

## Where This Started

We've been working on Adelkrieg for several years at this point. The idea has evolved over time, ultimately growing into a full platform to support the game. Two major aspects of the platform use images: user profiles and maps. Being a new platform, we wanted to ensure we supported the latest image standards, such as [WebP](https://developers.google.com/speed/webp) and [AVIF](https://aomedia.org/specifications/avif/). We did not expect that it would lead us down a major rabbit hole.

Both formats are everywhere now. Browsers have supported them for years, and it's increasingly common to save an image from the web and end up with a WebP or AVIF image. We didn't want anyone to have to convert images to another format just to use them on their profile or in a map; we wanted to minimize friction when using the platform.

## What Java Offers Today

Our backend is written entirely in Java. As such, our image processing pipeline primarily utilizes [ImageIO](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/imageio/package-summary.html) and some of the [TwelveMonkeys](https://github.com/haraldk/TwelveMonkeys) extensions. While TwelveMonkeys does have decent WebP read support, it does not support writing WebP, nor does it support AVIF at all. There are some community repositories out there that add partial support for these things, but they are typically unmaintained and largely incomplete. In addition, some of these solutions simply wrap native libraries. We would have much preferred a fully-Java solution with no dependencies.

We also found [JDeli](https://www.idrsolutions.com/jdeli/), a commercial offering. It ticked nearly all of the boxes: read/write support for WebP and AVIF, pure Java, ImageIO extensions, and no dependencies. However, it does not support animated AVIF, which is something we wanted to support. On top of that, it is neither free nor open source. That means we couldn't inspect or fix the code that handles files from people we don't know, and as a small studio, an annual recurring cost is hard for us to justify.

Thus, we decided it would be best to tackle this ourselves. We knew this would be an absolutely massive task, but we felt it was worth it due to how important images are to Adelkrieg, and we felt the entire ecosystem could benefit from this work, which is why we plan to open-source it. We opted for a [clean-room implementation](https://en.wikipedia.org/wiki/Clean-room_design) based purely on the published specifications: the RFCs for WebP, and the [AOMedia](https://aomedia.org/) specifications and related ISO standards for AVIF.

## Why Not Just Use the Native Libraries?

We mentioned that some of the existing solutions simply wrap native libraries, such as [libwebp](https://chromium.googlesource.com/webm/libwebp), [libavif](https://github.com/AOMediaCodec/libavif), and [dav1d](https://code.videolan.org/videolan/dav1d). To be clear, these are excellent libraries. They're fast, they're battle-tested, and they're most likely what your browser is using to show you images right now. So why were we so set on avoiding them?

The biggest reason is safety. Every image uploaded to Adelkrieg comes from someone we don't know, and an image decoder is exactly where those bytes end up. Native code manages its own memory, which means a single bug in a decoder can turn a malicious image into a compromised server. This isn't just a hypothetical, either. In 2023, a vulnerability in libwebp ([CVE-2023-4863](https://nvd.nist.gov/vuln/detail/CVE-2023-4863)) allowed a specially crafted WebP image to write outside of its own memory, and it was actively being exploited before it was fixed. In Java, that same kind of bug results in an exception, and we can catch an exception.

It's also a matter of stability. When native code crashes, it takes the entire JVM down with it, along with everything else running on that server. That is a lot to put at risk over a profile picture!

Finally, there's the practical side of things. Native libraries mean shipping and maintaining binaries for every platform and architecture we develop on or deploy to, and keeping all of them up to date. A pure Java library is just a regular dependency that works anywhere Java does.

## What We Wanted Instead

With all of that in mind, we came up with a list of what we actually wanted out of an image library:

- **Pure Java With No Dependencies**: No native code, and nothing else to pull in. If Java runs there, so does the library.
- **Safe on Untrusted Input**: Any file, no matter how broken or malicious, should give us either an image or an error. It should never crash, hang, or eat all of the server's memory. We also wanted to be able to set limits on an image's dimensions and memory usage that are enforced _before_ the work is done, rather than after.
- **Exact Output**: The pixels we decode should match the reference decoders exactly, not just look close enough.
- **Reading and Writing**: We don't just accept images, we create them too.
- **ImageIO Support**: It needed to plug into the image pipeline we already have, without requiring us to rewrite it.

That fourth point is more important than it may seem. For example, we found that some perfectly valid AVIF files don't display correctly in every browser. Rather than rejecting those uploads, we convert them to WebP when we serve them, and that requires being able to write WebP as well as read AVIF.

## Writing It From the Specifications

A clean-room implementation means the library is written purely from the published specifications, and nothing is translated or ported from another implementation's code.

For WebP, there are two documents:

- [RFC 9649](https://www.rfc-editor.org/rfc/rfc9649), which defines the WebP container and the lossless format.
- [RFC 6386](https://www.rfc-editor.org/rfc/rfc6386), which defines VP8, the video format that lossy WebP is built on.

AVIF takes quite a few more:

- The [AV1 Image File Format](https://aomediacodec.github.io/av1-avif/) specification, which defines AVIF itself.
- The [AV1 Bitstream & Decoding Process Specification](https://aomediacodec.github.io/av1-spec/av1-spec.pdf), which defines how AV1 is decoded. This is by far the largest of the bunch.
- The [AV1 Codec ISO Media File Format Binding](https://aomediacodec.github.io/av1-isobmff/), which defines how AV1 is stored inside of a file.
- ISO/IEC 14496-12 (the ISO Base Media File Format), which defines the boxes that every AVIF file is made of.
- ISO/IEC 23008-12 (HEIF) and its two amendments, which define how images are stored in those boxes. This covers things like grids, rotation and mirroring, transparency, metadata, and image sequences.
- ISO/IEC 23000-22 (MIAF) and its amendment, which is the format that AVIF is a profile of. It sets the rules for what a file is allowed to contain and how a reader should interpret it.
- ISO 21496-1, which defines gain maps. These let a single image be shown properly on both standard and HDR displays. We read the base image today, but we don't apply gain maps yet.
- ISO 22028-5, which covers HDR and wide color gamut still images, including the default way to bring an HDR image down to standard range.
- [ITU-T H.273](https://www.itu.int/rec/T-REC-H.273), which defines how a file describes its colors.
- [ITU-R BT.2100](https://www.itu.int/rec/R-REC-BT.2100) and a handful of related ITU-R documents, which cover HDR and tone mapping, along with the [ICC specification](https://www.color.org/icc_specs2/), which defines color profiles.

Here's the fun part: both of these formats are really video formats in disguise. A lossy WebP image is a single frame of VP8 video, and an AVIF image is essentially a frame of AV1 video wrapped up in a container. This means that in order to read an AVIF image, you need a full AV1 decoder. So, in order to let people upload profile pictures, we ended up needing to write an entire video decoder. There's that rabbit hole we mentioned!

Why go clean-room at all? Porting an existing decoder line by line would almost certainly have been faster. However, we would have ended up with code we didn't fully understand, shaped by languages that have very different strengths than Java does. Writing from the specifications means we understand every part of what we're shipping, and there are never any questions about where the code came from. Plus, it's fun to learn new things!

So, how do we know it's actually correct? This is where the existing libraries come in. While we don't use any of their code, we do compare our output against theirs:

- The WebP decoder matches libwebp's output on libwebp's own test data.
- The AV1 decoder matches the output of both dav1d and [libaom](https://aomedia.googlesource.com/aom/) across hundreds of test streams.
- All 172 files in the AVIF specification's [test repository](https://github.com/AOMediaCodec/av1-avif/tree/main/testFiles) are read and checked against a reference.

On top of that, our tests deliberately corrupt and truncate over a hundred thousand files to make sure the library always fails gracefully, and we fuzz the decoders and encoders as well.

## What It Costs Us

We want to be upfront about the trade-offs here, because there definitely are some.

The first is performance. The native libraries are faster than we are, and we don't expect to ever fully close that gap. In our benchmarks, libwebp reads WebP images somewhere between 1.4 and 2.6 times as fast as we do, and dav1d decodes AV1 anywhere from 7 to 10 times as fast on a single thread. dav1d is filled with hand-written assembly, and that's simply not something Java can compete with.

It's not all bad news, though! We read WebP images 2.5 to 4.5 times as fast as TwelveMonkeys does. Our lossless WebP encoder is also nearly 7 times as fast as libwebp at its default settings, at the cost of files that are about 6% larger. As for AVIF, a 1024x768 image decodes in around 40 milliseconds. For avatars, banners, and maps, that is more than fast enough.

The second is time. This took a lot of it, and that is time we did not spend on the game itself. As we said in our [backend architecture deep dive](/blog/adelkrieg-dev-blog-a-backend-architecture-deep-dive), we would rather take a little extra time up front to build a solid foundation than rush something out, and we believe that applies here as well.

The last is that it isn't finished. The biggest missing piece is writing AVIF, which we can't do just yet.

## Where It Stands and What's Next

As of today, the library can read and write WebP images, including lossy, lossless, transparent, and animated ones. It can also read AVIF images, including transparency, HDR, and animated AVIF! It's already integrated into Adelkrieg's backend, where it handles the images that get uploaded to the platform.

Writing AVIF is what we're tackling next.

We said earlier that we felt the entire ecosystem could benefit from this work, and we meant it. We plan to open-source the library later on, once it's more feature-complete, and we'll have more to share when that time comes.

Thanks for reading!
